-- ============================================================================
-- FlorisManager · Sistema de RESERVAS de inventario para cotizaciones
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Supabase → SQL Editor → New query → pega TODO → Run.
--   2. Ejecutar DESPUÉS de schema.sql, rls_policies.sql, codigos_automaticos.sql,
--      entradas_sin_proveedor.sql, y (Fase 1 SaaS) multiempresa_schema.sql,
--      multiempresa_triggers.sql y multiempresa_rls.sql.
--   Es IDEMPOTENTE (puede correrse varias veces sin duplicar nada).
--
-- ----------------------------------------------------------------------------
-- MODELO (tres conceptos)
-- ----------------------------------------------------------------------------
--   • Stock FÍSICO    = productos.cantidad_disponible  (lo que hay en bodega).
--   • Stock RESERVADO = Σ cantidades de cotizacion_detalles cuyas cotizaciones
--                       están en estado 'Pendiente'  (se CALCULA, no se guarda).
--   • Stock DISPONIBLE = Físico − Reservado.
--
-- Reglas:
--   • Crear cotización  -> reserva (no toca el físico).
--   • Aprobar cotización -> crea salida, descuenta el físico y libera la reserva
--                           (la cotización deja de ser 'Pendiente'), todo atómico.
--   • Rechazar/cancelar  -> solo libera la reserva (no toca el físico).
--   • Concurrencia       -> SELECT ... FOR UPDATE sobre los productos evita
--                           sobreventa.
--
-- Fase 1 SaaS — multi-tenant: `empresa_id` en cotizaciones/cotizacion_detalles
-- se completa solo (trigger `asignar_empresa_id`/`asignar_empresa_id_detalle`,
-- ver multiempresa_triggers.sql).
--
-- Cerrado en esta pasada (antes documentado como pendiente, resultó ser más
-- grave de lo que decía la nota original):
--   • `numero_cotizacion` ahora es POR EMPRESA (COT-<año>-NNN, mismo patrón
--     advisory-lock + max() acotado que ya usan entradas/salidas/facturas).
--   • `crear_cotizacion_publica`/`crear_cotizacion_admin` exigen el permiso
--     'cotizaciones.crear' y verifican que TODOS los `producto_id` recibidos
--     pertenezcan a la empresa de quien llama (antes no se verificaba: un
--     item con el id de un producto de OTRA empresa se aceptaba igual).
--   • `cambiar_estado_cotizacion` exige 'cotizaciones.cambiar_estado' — pero
--     el chequeo usa el `empresa_id` de LA COTIZACIÓN (`p_id`), no el de quien
--     llama. Esto no era solo una falta de granularidad de permisos: al ser
--     SECURITY DEFINER, la función se salta RLS por completo, así que
--     cualquier usuario autenticado podía aprobar/rechazar la cotización de
--     OTRA empresa adivinando su id (correlativo, no confidencial). El mismo
--     patrón (fetch de la fila → permiso evaluado con el empresa_id de esa
--     fila, no el del caller) se aplicó también en supabase/facturacion.sql.
--
-- Vitrina pública por slug (ver supabase/vitrina_publica.sql): `anon` vuelve a
-- tener acceso a `crear_cotizacion_publica`, que ahora recibe `p_empresa_id`
-- explícito (resuelto del slug de la URL) en vez de `mi_empresa_id()`, nulo
-- para un visitante sin sesión.
-- ============================================================================

-- Defensa adicional (además del advisory-lock en las funciones de abajo):
-- mismo patrón que idx_facturas_empresa_numero en supabase/facturacion.sql.
create unique index if not exists idx_cotizaciones_empresa_numero on cotizaciones(empresa_id, numero_cotizacion);


-- ----------------------------------------------------------------------------
-- 1) Disponibilidad por producto (para el Catálogo y el formulario de
--    cotización). SECURITY DEFINER: calcula saltándose RLS y devuelve solo
--    agregados (nunca datos de clientes ni de cotizaciones).
-- ----------------------------------------------------------------------------
drop function if exists public.stock_disponible_por_flor();

create or replace function public.stock_disponible_por_producto()
returns table(producto_id bigint, reservado bigint, disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  select p.id as producto_id,
         coalesce(r.reservado, 0)::bigint as reservado,
         greatest(p.cantidad_disponible - coalesce(r.reservado, 0), 0)::bigint as disponible
  from productos p
  left join (
    select cd.producto_id, sum(cd.cantidad) as reservado
    from cotizacion_detalles cd
    join cotizaciones c on c.id = cd.cotizacion_id
    where c.estado = 'Pendiente'
    group by cd.producto_id
  ) r on r.producto_id = p.id;
$$;


-- ----------------------------------------------------------------------------
-- 2) Cotización PÚBLICA (visitante de la vitrina por slug, sin sesión): la
--    empresa la manda el cliente explícitamente (`p_empresa_id`, resuelta del
--    slug de la URL) — no se puede usar `mi_empresa_id()` porque depende de
--    `auth.uid()`, nulo para un visitante anónimo. El único chequeo de
--    autorización posible aquí es "la empresa existe y está Activa"; no hay
--    permisos granulares para un visitante sin cuenta.
-- ----------------------------------------------------------------------------
drop function if exists public.crear_cotizacion_publica(text, text, date, text, jsonb);

create or replace function public.crear_cotizacion_publica(
  p_empresa_id        bigint,
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_anio        text;
  v_cliente_id  bigint;
  v_cot_id      bigint;
  v_numero      text;
  v_next        int;
  v_subtotal    numeric(12,2);
  v_distintas   int;
  v_activas     int;
begin
  if not exists (select 1 from empresas where id = p_empresa_id and estado = 'Activa') then
    raise exception 'Esta tienda no está disponible.';
  end if;
  v_empresa_id := p_empresa_id;

  if coalesce(btrim(p_cliente_nombre), '') = '' or coalesce(btrim(p_cliente_telefono), '') = '' then
    raise exception 'Nombre y teléfono son obligatorios.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;

  -- Bloquea los productos involucrados: serializa reservas concurrentes (anti-sobreventa).
  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  -- Todos los productos deben existir, pertenecer a ESTA empresa y estar
  -- activos (antes no se verificaba la empresa: un producto ajeno se aceptaba igual).
  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_activas
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.estado = 'Activo' and p.empresa_id = v_empresa_id;
  if v_activas <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  -- Verifica DISPONIBLE (físico − reservado en pendientes) por producto.
  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  insert into clientes (nombre, telefono)
  values (btrim(p_cliente_nombre), btrim(p_cliente_telefono))
  returning id into v_cliente_id;

  -- Número correlativo POR EMPRESA (advisory lock evita números duplicados en concurrencia).
  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int), 0) + 1
    into v_next from cotizaciones where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  -- Subtotal con el precio real del catálogo (no se confía en el cliente),
  -- aplicando el DESCUENTO POR CANTIDAD por línea (6→5%, 12→10%, 24→15%).
  -- IMPORTANTE: esto es SOLO cálculo de precio; la lógica de reservas/stock de
  -- arriba no cambia. El precio unitario con descuento se redondea a 2 decimales.
  select coalesce(sum(
           (it->>'cantidad')::int
           * round(p.precio_venta * (case
               when (it->>'cantidad')::int >= 24 then 0.85
               when (it->>'cantidad')::int >= 12 then 0.90
               when (it->>'cantidad')::int >= 6  then 0.95
               else 1 end), 2)
         ), 0)
    into v_subtotal
    from jsonb_array_elements(p_items) it
    join productos p on p.id = (it->>'producto_id')::bigint;

  insert into cotizaciones (numero_cotizacion, fecha, cliente_id, subtotal, total, observaciones, estado)
  values (v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
          nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente')
  returning id into v_cot_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_cot_id,
         p.id,
         (it->>'cantidad')::int,
         round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2),
         (it->>'cantidad')::int * round(p.precio_venta * (case
             when (it->>'cantidad')::int >= 24 then 0.85
             when (it->>'cantidad')::int >= 12 then 0.90
             when (it->>'cantidad')::int >= 6  then 0.95
             else 1 end), 2)
  from jsonb_array_elements(p_items) it
  join productos p on p.id = (it->>'producto_id')::bigint
  where (it->>'cantidad')::int > 0;

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 3) Cotización del ADMINISTRADOR: el admin escribe el nombre y el teléfono del
--    cliente (AMBOS OPCIONALES; si faltan se usan valores por defecto), precios
--    que fija el admin. Mismo control de disponibilidad y de concurrencia; número
--    correlativo interno generado en el servidor.
-- ----------------------------------------------------------------------------
-- Elimina la versión anterior basada en cliente_id (cambió la firma).
drop function if exists public.crear_cotizacion_admin(bigint, date, text, jsonb);

create or replace function public.crear_cotizacion_admin(
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_anio        text;
  v_cliente_id  bigint;
  v_cot_id      bigint;
  v_numero      text;
  v_next        int;
  v_subtotal    numeric(12,2);
  v_nombre      text;
  v_telefono    text;
  v_distintas   int;
  v_propios     int;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;

  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  -- Todos los productos deben pertenecer a ESTA empresa (antes no se
  -- verificaba: un producto de otra empresa se aceptaba igual).
  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.empresa_id = v_empresa_id;
  if v_propios <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  -- Cliente: nombre y teléfono OPCIONALES. Si faltan, se registran valores por
  -- defecto (la columna cliente_id de cotizaciones es obligatoria).
  v_nombre   := coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar');
  v_telefono := coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D');
  insert into clientes (nombre, telefono) values (v_nombre, v_telefono)
  returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int), 0) + 1
    into v_next from cotizaciones where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  select coalesce(sum((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric), 0)
    into v_subtotal from jsonb_array_elements(p_items) it;

  insert into cotizaciones (numero_cotizacion, fecha, cliente_id, subtotal, total, observaciones, estado)
  values (v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
          nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente')
  returning id into v_cot_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_cot_id,
         (it->>'producto_id')::bigint,
         (it->>'cantidad')::int,
         (it->>'precio_unitario_historico')::numeric,
         (it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric
  from jsonb_array_elements(p_items) it
  where (it->>'cantidad')::int > 0;

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 3.5) Helpers de venta/reversa de inventario, compartidos por
--      `cambiar_estado_cotizacion` (abajo) y por la facturación
--      (supabase/facturacion.sql: `crear_factura_pos`/`anular_factura`, que se
--      instala DESPUÉS de este archivo). Es la misma lógica que antes vivía
--      inline en `cambiar_estado_cotizacion` — se extrae para no duplicar
--      código sensible a concurrencia (locks) entre cotizaciones y facturas.
-- ----------------------------------------------------------------------------
create or replace function public._registrar_venta_productos(p_items jsonb, p_observaciones text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  -- p_items: [{producto_id, cantidad}, ...] ya agregado (sin duplicados) por
  -- el llamador. `numero_salida`/`empresa_id` los asignan los triggers.
  for r in select (it->>'producto_id')::bigint as producto_id, (it->>'cantidad')::int as cantidad
           from jsonb_array_elements(p_items) it
  loop
    insert into salidas (fecha, producto_id, cantidad, motivo, observaciones)
    values (current_date, r.producto_id, r.cantidad, 'Venta', p_observaciones);
    update productos
      set cantidad_disponible = cantidad_disponible - r.cantidad,
          actualizado_en = now()
    where id = r.producto_id;
  end loop;
end;
$$;
-- Privada: sin chequeo de permisos propio (confía en que quien la llama ya
-- validó todo). Solo debe invocarse desde otra función SECURITY DEFINER (las
-- llamadas internas corren con los privilegios del dueño de la función, así
-- que estos revoke no rompen esas llamadas) — nunca expuesta como RPC directa.
revoke all on function public._registrar_venta_productos(jsonb, text) from public, anon, authenticated;

create or replace function public._revertir_venta_productos(p_items jsonb, p_observaciones text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  -- Inverso de _registrar_venta_productos: repone el físico con una ENTRADA
  -- compensatoria por línea (la salida/venta original NO se toca, queda como
  -- registro de auditoría). El costo se hereda de la última compra real de
  -- cada producto; si nunca se compró, queda en 0.
  for r in select (it->>'producto_id')::bigint as producto_id, (it->>'cantidad')::int as cantidad
           from jsonb_array_elements(p_items) it
  loop
    insert into entradas (fecha, producto_id, cantidad, precio_compra_historico, observaciones)
    values (
      current_date, r.producto_id, r.cantidad,
      coalesce((select e.precio_compra_historico
                  from entradas e
                 where e.producto_id = r.producto_id
                 order by e.id desc
                 limit 1), 0),
      p_observaciones
    );
    update productos
      set cantidad_disponible = cantidad_disponible + r.cantidad,
          actualizado_en = now()
    where id = r.producto_id;
  end loop;
end;
$$;
-- Privada, mismo motivo que _registrar_venta_productos arriba.
revoke all on function public._revertir_venta_productos(jsonb, text) from public, anon, authenticated;


-- ----------------------------------------------------------------------------
-- 4) Cambio de estado de una cotización, con toda la lógica de inventario.
--    • Pendiente  -> Aprobada : crea salidas 'Venta', descuenta físico, libera reserva.
--    • Pendiente  -> Rechazada: solo libera la reserva (no toca el físico).
--    • Rechazada  -> Pendiente/Aprobada: re-verifica disponibilidad.
--    • Aprobada   -> Pendiente/Rechazada  (REVERSA):
--        La aprobación ya descontó el físico y dejó una salida 'Venta'. Para NO
--        borrar historial, se REPONE el físico con una ENTRADA compensatoria por
--        cada producto (la salida 'Venta' original se conserva intacta para
--        auditoría). Si vuelve a 'Pendiente', además re-reserva el stock (que
--        acaba de reponer).
-- ----------------------------------------------------------------------------
create or replace function public.cambiar_estado_cotizacion(
  p_id     bigint,
  p_nuevo  text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actual      text;
  v_numero      text;
  v_empresa_id  bigint;
begin
  if p_nuevo not in ('Pendiente', 'Aprobada', 'Rechazada') then
    raise exception 'Estado inválido.';
  end if;

  select estado, numero_cotizacion, empresa_id into v_actual, v_numero, v_empresa_id
  from cotizaciones where id = p_id for update;
  if not found then
    raise exception 'Cotización no encontrada.';
  end if;
  -- SECURITY DEFINER se salta RLS: sin este chequeo, cualquier usuario
  -- autenticado podría operar sobre la cotización de OTRA empresa adivinando
  -- su id (correlativo). Se evalúa con el empresa_id DE LA FILA, no el de
  -- quien llama, para que también bloquee a alguien que no pertenece a esta
  -- empresa en absoluto (mi_empresa_id() suyo sería NULL o distinto).
  if not public.tiene_permiso(v_empresa_id, 'cotizaciones.cambiar_estado') then
    raise exception 'No autorizado.';
  end if;
  if v_actual = p_nuevo then
    return;
  end if;

  -- Bloquea los productos involucrados (reserva/deducción segura frente a concurrencia).
  perform 1 from productos
   where id in (select producto_id from cotizacion_detalles where cotizacion_id = p_id)
   for update;

  -- REVERSA de una cotización APROBADA (-> Pendiente o Rechazada):
  -- se repone el físico con una ENTRADA compensatoria por producto. La salida
  -- 'Venta' original NO se toca (queda como registro de la venta que se
  -- revirtió). Esto ocurre ANTES de la verificación de disponibilidad, así que
  -- reponer el stock y volver a reservarlo para esta misma cotización siempre cabe.
  if v_actual = 'Aprobada' then
    perform public._revertir_venta_productos(
      (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
         from (select producto_id, sum(cantidad) as cantidad
                 from cotizacion_detalles where cotizacion_id = p_id group by producto_id) x),
      'Entrada compensatoria por reversa de la cotización ' || coalesce(v_numero, '') ||
      ' (se revirtió su aprobación).'
    );
  end if;

  -- Volver a reservar (->Pendiente) o vender (->Aprobada) exige disponibilidad,
  -- excluyendo esta misma cotización del reservado. (Tras una reversa, el físico
  -- ya se repuso arriba, así que la reserva de esta misma cotización cabe.)
  if p_nuevo in ('Pendiente', 'Aprobada') then
    if exists (
      select 1
      from (select producto_id, sum(cantidad) as pedido from cotizacion_detalles
            where cotizacion_id = p_id group by producto_id) req
      join productos p on p.id = req.producto_id
      where req.pedido > p.cantidad_disponible - coalesce((
        select sum(cd.cantidad) from cotizacion_detalles cd
        join cotizaciones c on c.id = cd.cotizacion_id
        where c.estado = 'Pendiente' and cd.cotizacion_id <> p_id and cd.producto_id = req.producto_id), 0)
    ) then
      raise exception 'No hay stock disponible suficiente para esta operación.';
    end if;
  end if;

  -- Al aprobar: crear la salida por cada producto y descontar el físico (una sola operación).
  if p_nuevo = 'Aprobada' then
    perform public._registrar_venta_productos(
      (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
         from (select producto_id, sum(cantidad) as cantidad
                 from cotizacion_detalles where cotizacion_id = p_id group by producto_id) x),
      'Salida automática por aprobación de cotización ' || coalesce(v_numero, '')
    );
  end if;

  update cotizaciones set estado = p_nuevo where id = p_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 5) Permisos de ejecución.
--    Vitrina pública por slug: `crear_cotizacion_publica` vuelve a otorgarse
--    a `anon` (ver supabase/vitrina_publica.sql para el resto de permisos
--    públicos: lectura de empresas/productos y stock_disponible_por_producto_publico).
-- ----------------------------------------------------------------------------
revoke all on function public.stock_disponible_por_producto() from public;
grant execute on function public.stock_disponible_por_producto() to authenticated;

revoke all on function public.crear_cotizacion_publica(bigint, text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint, text, text, date, text, jsonb) to anon, authenticated;

revoke all on function public.crear_cotizacion_admin(text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_admin(text, text, date, text, jsonb) to authenticated;

revoke all on function public.cambiar_estado_cotizacion(bigint, text) from public;
grant execute on function public.cambiar_estado_cotizacion(bigint, text) to authenticated;
