-- ============================================================================
-- Productos tipo Servicio (sin stock físico)
-- ----------------------------------------------------------------------------
-- Ejecutar AL FINAL, después de reservas.sql, facturacion.sql y
-- vitrina_publica.sql (redefine funciones que esos archivos ya crearon). Es
-- IDEMPOTENTE.
--
-- Hasta ahora toda fila de `productos` asumía stock físico rastreable. Esto
-- agrega `productos.tipo` ('Producto' | 'Servicio') y hace que un ítem
-- 'Servicio' quede completamente EXCLUIDO de: el chequeo de "¿hay stock
-- disponible?" en cotizaciones/facturas, el descuento/reposición de stock al
-- aprobar/anular, y Entradas/Salidas (nunca se inserta un movimiento para un
-- servicio). No cambia el comportamiento de ningún producto físico existente
-- — todas las filas actuales quedan en 'Producto' (el default) y las
-- funciones de abajo, para ellas, hacen exactamente lo mismo que antes.
--
-- No se editaron reservas.sql/facturacion.sql/multiempresa_triggers.sql en el
-- sitio: se redefinen sus funciones aquí vía `create or replace function`
-- (mismo patrón que vitrina_publica.sql/marca_empresa.sql), para no tocar el
-- historial de esos archivos.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Columna `tipo`. A diferencia de `categoria` (texto libre sin validar),
--    esta SÍ la lee lógica de negocio, así que lleva `not null` + `check`,
--    igual que `estado`.
-- ----------------------------------------------------------------------------
alter table productos add column if not exists tipo text not null default 'Producto';

alter table productos drop constraint if exists productos_tipo_check;
alter table productos add constraint productos_tipo_check check (tipo in ('Producto', 'Servicio'));


-- ----------------------------------------------------------------------------
-- 2) Cotización pública: el chequeo de disponibilidad ahora solo mira los
--    ítems `tipo = 'Producto'` — un servicio nunca puede disparar "no hay
--    stock disponible" (no tiene stock que agotar).
-- ----------------------------------------------------------------------------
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
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;

  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_activas
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.estado = 'Activo' and p.empresa_id = v_empresa_id;
  if v_activas <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  -- Verifica DISPONIBLE solo para ítems tipo 'Producto' (el join excluye
  -- 'Servicio' — nunca puede aparecer en este exists()).
  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id and p.tipo = 'Producto'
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

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int), 0) + 1
    into v_next from cotizaciones where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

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
-- 3) Cotización del administrador: mismo cambio, el chequeo de disponible
--    excluye 'Servicio'.
-- ----------------------------------------------------------------------------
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
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;

  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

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
    join productos p on p.id = req.producto_id and p.tipo = 'Producto'
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  v_nombre   := coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar');
  v_telefono := coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D');
  insert into clientes (nombre, telefono) values (v_nombre, v_telefono)
  returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int), 0) + 1
    into v_next from cotizaciones where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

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
-- 4) Helpers de venta/reversa: el loop por ítem se salta por completo (sin
--    insertar en salidas/entradas, sin tocar cantidad_disponible) cuando el
--    producto es 'Servicio'.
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
  for r in select (it->>'producto_id')::bigint as producto_id, (it->>'cantidad')::int as cantidad
           from jsonb_array_elements(p_items) it
  loop
    if exists (select 1 from productos where id = r.producto_id and tipo = 'Servicio') then
      continue;
    end if;
    insert into salidas (fecha, producto_id, cantidad, motivo, observaciones)
    values (current_date, r.producto_id, r.cantidad, 'Venta', p_observaciones);
    update productos
      set cantidad_disponible = cantidad_disponible - r.cantidad,
          actualizado_en = now()
    where id = r.producto_id;
  end loop;
end;
$$;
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
  for r in select (it->>'producto_id')::bigint as producto_id, (it->>'cantidad')::int as cantidad
           from jsonb_array_elements(p_items) it
  loop
    if exists (select 1 from productos where id = r.producto_id and tipo = 'Servicio') then
      continue;
    end if;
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
revoke all on function public._revertir_venta_productos(jsonb, text) from public, anon, authenticated;


-- ----------------------------------------------------------------------------
-- 5) Cambio de estado de cotización: mismo cambio en la re-verificación de
--    disponibilidad (excluye 'Servicio'); el resto de la función no toca
--    stock directamente, ya delega en los dos helpers de arriba.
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
  if not public.tiene_permiso(v_empresa_id, 'cotizaciones.cambiar_estado') then
    raise exception 'No autorizado.';
  end if;
  if v_actual = p_nuevo then
    return;
  end if;

  perform 1 from productos
   where id in (select producto_id from cotizacion_detalles where cotizacion_id = p_id)
   for update;

  if v_actual = 'Aprobada' then
    perform public._revertir_venta_productos(
      (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
         from (select producto_id, sum(cantidad) as cantidad
                 from cotizacion_detalles where cotizacion_id = p_id group by producto_id) x),
      'Entrada compensatoria por reversa de la cotización ' || coalesce(v_numero, '') ||
      ' (se revirtió su aprobación).'
    );
  end if;

  if p_nuevo in ('Pendiente', 'Aprobada') then
    if exists (
      select 1
      from (select producto_id, sum(cantidad) as pedido from cotizacion_detalles
            where cotizacion_id = p_id group by producto_id) req
      join productos p on p.id = req.producto_id and p.tipo = 'Producto'
      where req.pedido > p.cantidad_disponible - coalesce((
        select sum(cd.cantidad) from cotizacion_detalles cd
        join cotizaciones c on c.id = cd.cotizacion_id
        where c.estado = 'Pendiente' and cd.cotizacion_id <> p_id and cd.producto_id = req.producto_id), 0)
    ) then
      raise exception 'No hay stock disponible suficiente para esta operación.';
    end if;
  end if;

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
-- 6) Factura POS (venta directa de mostrador): mismo cambio en el chequeo de
--    disponible; el descuento de stock ya delega en _registrar_venta_productos.
-- ----------------------------------------------------------------------------
create or replace function public.crear_factura_pos(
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
  v_cliente_id  bigint;
  v_factura_id  bigint;
  v_numero      text;
  v_subtotal    numeric(12,2);
  v_nombre      text;
  v_telefono    text;
  v_items_agg   jsonb;
  v_distintas   int;
  v_propios     int;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La factura debe incluir al menos un ítem.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;

  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
  from (select distinct (it->>'producto_id')::bigint as producto_id from jsonb_array_elements(p_items) it) req
  join productos p on p.id = req.producto_id and p.empresa_id = v_empresa_id;
  if v_propios <> v_distintas then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  if exists (
    select 1
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it group by 1) req
    join productos p on p.id = req.producto_id and p.tipo = 'Producto'
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  v_nombre   := coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar');
  v_telefono := coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D');
  insert into clientes (nombre, telefono) values (v_nombre, v_telefono)
  returning id into v_cliente_id;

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

  insert into facturas (fecha, cliente_id, subtotal, total, observaciones)
  values (p_fecha, v_cliente_id, v_subtotal, v_subtotal, nullif(btrim(coalesce(p_observaciones, '')), ''))
  returning id, numero_factura into v_factura_id, v_numero;

  insert into factura_detalles (factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_factura_id,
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

  select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
    into v_items_agg
    from (select (it->>'producto_id')::bigint as producto_id, sum((it->>'cantidad')::int) as cantidad
            from jsonb_array_elements(p_items) it group by 1) x;

  perform public._registrar_venta_productos(v_items_agg, 'Venta directa — factura ' || coalesce(v_numero, ''));

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 7) Bonus de coherencia: numeración con prefijo por tipo (P-0001 para
--    productos, S-0001 para servicios) en vez de un único correlativo ciego
--    al tipo — evita que un servicio se vea etiquetado "P-0002" en tablas/PDF.
--    `p_tipo` con default mantiene compatible cualquier llamada existente con
--    un solo argumento.
-- ----------------------------------------------------------------------------
create or replace function public.generar_codigo_producto(p_empresa_id bigint, p_tipo text default 'Producto')
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next    int;
  v_prefijo text;
  candidato text;
begin
  v_prefijo := case when p_tipo = 'Servicio' then 'S' else 'P' end;
  perform pg_advisory_xact_lock(hashtext('productos_codigo:' || p_empresa_id::text || ':' || v_prefijo));
  select coalesce(max((substring(codigo from '(\d+)$'))::int), 0) + 1
    into v_next
    from productos
    where empresa_id = p_empresa_id and codigo like v_prefijo || '-%' and codigo ~ '\d+$';
  candidato := v_prefijo || '-' || lpad(coalesce(v_next, 1)::text, 4, '0');
  return candidato;
end;
$$;

create or replace function public.productos_asignar_codigo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.codigo := public.generar_codigo_producto(new.empresa_id, new.tipo);
  return new;
end;
$$;


-- ----------------------------------------------------------------------------
-- 8) `tipo` inmutable después de creado, mismo mecanismo que ya usa `codigo`
--    (trg_productos_bloquear_codigo, multiempresa_triggers.sql) — reclasificar
--    un producto con historial de Entradas/Salidas a 'Servicio' dejaría ese
--    historial huérfano y `cantidad_disponible` sin sentido; más simple no
--    permitirlo que reconciliarlo.
-- ----------------------------------------------------------------------------
create or replace function public.productos_bloquear_tipo()
returns trigger
language plpgsql
as $$
begin
  if new.tipo is distinct from old.tipo then
    raise exception 'El tipo de un producto no se puede modificar (% -> %).', old.tipo, new.tipo;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_productos_bloquear_tipo on productos;
create trigger trg_productos_bloquear_tipo
  before update on productos
  for each row
  execute function public.productos_bloquear_tipo();
