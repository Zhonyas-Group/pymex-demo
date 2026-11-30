-- ============================================================================
-- Facturación (simple, no fiscal)
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_schema.sql, multiempresa_triggers.sql,
-- multiempresa_rls.sql, marca_empresa.sql, y de la versión actualizada de
-- reservas.sql (usa `mi_empresa_id()`/`tiene_permiso()` de multiempresa_rls.sql
-- y los helpers `_registrar_venta_productos`/`_revertir_venta_productos`
-- extraídos en reservas.sql). Es IDEMPOTENTE.
--
-- Una factura nace de dos formas (ver src/views/CotizacionesView.tsx y
-- src/components/CartDrawer.tsx):
--   • Desde una cotización YA APROBADA: la venta ya se confirmó y el stock ya
--     se descontó al aprobar; "generar factura" solo copia cliente/líneas/
--     totales a un nuevo documento, sin tocar inventario de nuevo.
--   • Venta directa de mostrador (sin cotización previa): descuenta stock
--     físico de inmediato, igual que aprobar una cotización.
--
-- Sin seguimiento de pago (solo Emitida/Anulada) — decisión de producto ya
-- tomada: el cobro se controla fuera del sistema por ahora.
--
-- Aislamiento entre empresas en las RPC (SECURITY DEFINER, se saltan RLS):
-- `crear_factura_desde_cotizacion`/`anular_factura` reciben un id existente
-- (cotización/factura) — el permiso se evalúa con el empresa_id DE ESA FILA,
-- nunca con el de quien llama, para bloquear de raíz a alguien que no
-- pertenece a esa empresa (mismo patrón aplicado a `cambiar_estado_cotizacion`
-- en reservas.sql). `crear_factura_pos` no recibe ningún id existente, pero sí
-- `producto_id` en `p_items`: se verifica que TODOS pertenezcan a la empresa
-- de quien llama antes de tocar nada (mismo chequeo que `crear_cotizacion_admin`).
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Esquema. Mismo patrón que cotizaciones/cotizacion_detalles (precios
--    históricos por línea, empresa_id en ambas tablas).
-- ----------------------------------------------------------------------------
create table if not exists facturas (
  id                 bigint generated always as identity primary key,
  numero_factura     text not null,
  empresa_id         bigint not null references empresas(id) on delete cascade,
  fecha              date not null,
  cliente_id         bigint not null references clientes(id) on delete restrict,
  cotizacion_id      bigint references cotizaciones(id) on delete restrict, -- null = venta directa de mostrador
  subtotal           numeric(12,2) not null default 0,
  total              numeric(12,2) not null default 0,
  observaciones      text,
  estado             text not null default 'Emitida' check (estado in ('Emitida','Anulada')),
  creado_en          timestamptz not null default now()
);
create unique index if not exists idx_facturas_empresa_numero on facturas(empresa_id, numero_factura);
-- Una cotización solo puede facturarse una vez (además de la comprobación
-- explícita en crear_factura_desde_cotizacion, que da un mensaje más claro).
create unique index if not exists idx_facturas_cotizacion_unica on facturas(cotizacion_id) where cotizacion_id is not null;
create index if not exists idx_facturas_cliente on facturas(cliente_id);

create table if not exists factura_detalles (
  id                          bigint generated always as identity primary key,
  factura_id                  bigint not null references facturas(id) on delete cascade,
  producto_id                 bigint not null references productos(id) on delete restrict,
  cantidad                    integer not null check (cantidad > 0),
  precio_unitario_historico   numeric(12,2) not null default 0,
  subtotal_linea              numeric(12,2) not null default 0,
  empresa_id                  bigint not null references empresas(id) on delete cascade
);
create index if not exists idx_facturadet_factura on factura_detalles(factura_id);
create index if not exists idx_facturadet_producto on factura_detalles(producto_id);

alter table facturas enable row level security;
alter table factura_detalles enable row level security;


-- ----------------------------------------------------------------------------
-- 2) empresa_id automático (mismo trigger `asignar_empresa_id()` ya usado por
--    productos/proveedores/clientes/entradas/salidas/cotizaciones — ver
--    multiempresa_triggers.sql) y numeración FAC-<año>-<correlativo> por
--    empresa (mismo patrón advisory-lock + max() acotado que ya usan
--    entradas_asignar_numero()/salidas_asignar_numero()).
-- ----------------------------------------------------------------------------
drop trigger if exists trg_00_facturas_asignar_empresa on facturas;
create trigger trg_00_facturas_asignar_empresa
  before insert on facturas
  for each row execute function public.asignar_empresa_id();

create or replace function public.facturas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_anio    text;
  v_next    int;
  candidato text;
begin
  v_anio := to_char(coalesce(new.fecha, current_date), 'YYYY');
  perform pg_advisory_xact_lock(hashtext('facturas_numero:' || new.empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_factura from '(\d+)$'))::int), 0) + 1
    into v_next
    from facturas
    where empresa_id = new.empresa_id and numero_factura like 'FAC-' || v_anio || '-%';
  candidato := 'FAC-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');
  new.numero_factura := candidato;
  return new;
end;
$$;

drop trigger if exists trg_10_facturas_asignar_numero on facturas;
create trigger trg_10_facturas_asignar_numero
  before insert on facturas
  for each row execute function public.facturas_asignar_numero();

-- factura_detalles hereda su empresa_id de la factura padre (mismo patrón que
-- asignar_empresa_id_detalle() para cotizacion_detalles).
create or replace function public.asignar_empresa_id_detalle_factura()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.empresa_id is null then
    select empresa_id into new.empresa_id from facturas where id = new.factura_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_00_facturadet_asignar_empresa on factura_detalles;
create trigger trg_00_facturadet_asignar_empresa
  before insert on factura_detalles
  for each row execute function public.asignar_empresa_id_detalle_factura();


-- ----------------------------------------------------------------------------
-- 3) RLS: solo lectura vía políticas de tabla — toda escritura pasa por las
--    RPC de la sección 4 (SECURITY DEFINER, sin FORCE ROW LEVEL SECURITY,
--    mismo patrón ya documentado en multiempresa_rls.sql).
-- ----------------------------------------------------------------------------
drop policy if exists "facturas_select" on facturas;
create policy "facturas_select" on facturas for select to authenticated
  using (public.tiene_permiso(empresa_id, 'facturas.ver'));

drop policy if exists "factura_detalles_select" on factura_detalles;
create policy "factura_detalles_select" on factura_detalles for select to authenticated
  using (public.tiene_permiso(empresa_id, 'facturas.ver'));


-- ----------------------------------------------------------------------------
-- 4) RPC: generar factura desde una cotización YA APROBADA. No toca stock (ya
--    se descontó al aprobar la cotización) — solo copia cliente/líneas/totales.
-- ----------------------------------------------------------------------------
create or replace function public.crear_factura_desde_cotizacion(p_cotizacion_id bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion  record;
  v_factura_id  bigint;
  v_numero      text;
begin
  -- Se lee la cotización PRIMERO y el permiso se evalúa con el empresa_id DE
  -- ESA FILA, no con mi_empresa_id() de quien llama: al ser SECURITY DEFINER,
  -- esta función se salta RLS, así que sin este orden cualquier usuario
  -- autenticado podría facturar la cotización de OTRA empresa adivinando su
  -- id (correlativo). El resultado termina siendo equivalente cuando el
  -- caller sí pertenece a esta empresa (un usuario pertenece a lo sumo a una),
  -- pero bloquea correctamente cuando no.
  select id, empresa_id, cliente_id, subtotal, total, estado
    into v_cotizacion
    from cotizaciones
    where id = p_cotizacion_id
    for update;
  if not found then
    raise exception 'La cotización no existe.';
  end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;
  if v_cotizacion.estado <> 'Aprobada' then
    raise exception 'Solo se puede facturar una cotización Aprobada.';
  end if;
  if exists (select 1 from facturas where cotizacion_id = p_cotizacion_id) then
    raise exception 'Esta cotización ya tiene una factura generada.';
  end if;

  insert into facturas (fecha, cliente_id, cotizacion_id, subtotal, total)
  values (current_date, v_cotizacion.cliente_id, p_cotizacion_id, v_cotizacion.subtotal, v_cotizacion.total)
  returning id, numero_factura into v_factura_id, v_numero;

  insert into factura_detalles (factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea
  from cotizacion_detalles
  where cotizacion_id = p_cotizacion_id;

  return v_numero;
end;
$$;


-- ----------------------------------------------------------------------------
-- 5) RPC: venta directa de mostrador (sin cotización previa). Mismo patrón de
--    verificación de disponible/bloqueo que crear_cotizacion_admin en
--    reservas.sql, más el descuento de stock inmediato (_registrar_venta_productos).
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

  -- Bloquea los productos involucrados (misma serialización anti-sobreventa
  -- que crear_cotizacion_admin/cambiar_estado_cotizacion).
  perform 1 from productos
   where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
   for update;

  -- Todos los productos deben pertenecer a ESTA empresa (mismo chequeo que
  -- crear_cotizacion_admin en reservas.sql — sin esto, se podía facturar
  -- usando el producto de otra empresa).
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
    join productos p on p.id = req.producto_id
    where req.pedido > p.cantidad_disponible - coalesce((
      select sum(cd.cantidad) from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      where c.estado = 'Pendiente' and cd.producto_id = req.producto_id), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  -- Cliente: nombre y teléfono OPCIONALES, igual que crear_cotizacion_admin.
  v_nombre   := coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar');
  v_telefono := coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D');
  insert into clientes (nombre, telefono) values (v_nombre, v_telefono)
  returning id into v_cliente_id;

  select coalesce(sum((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric), 0)
    into v_subtotal from jsonb_array_elements(p_items) it;

  insert into facturas (fecha, cliente_id, subtotal, total, observaciones)
  values (p_fecha, v_cliente_id, v_subtotal, v_subtotal, nullif(btrim(coalesce(p_observaciones, '')), ''))
  returning id, numero_factura into v_factura_id, v_numero;

  insert into factura_detalles (factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_factura_id,
         (it->>'producto_id')::bigint,
         (it->>'cantidad')::int,
         (it->>'precio_unitario_historico')::numeric,
         (it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric
  from jsonb_array_elements(p_items) it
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
-- 6) RPC: anular una factura. Repone el físico con una entrada compensatoria
--    (mismo mecanismo que revertir una cotización aprobada). No toca el
--    estado de la cotización de origen, si la hay: son documentos
--    independientes a propósito (una cotización sigue Aprobada aunque su
--    factura se anule; volver a facturarla exige generar una factura nueva).
-- ----------------------------------------------------------------------------
create or replace function public.anular_factura(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura     record;
  v_items_agg   jsonb;
begin
  -- Mismo orden que crear_factura_desde_cotizacion: se lee la factura primero
  -- y el permiso se evalúa con el empresa_id DE ESA FILA (no el de quien
  -- llama), para no depender de que el caller "también resulte pertenecer" a
  -- la empresa correcta — bloquea de raíz a alguien de otra empresa.
  select id, empresa_id, numero_factura, estado into v_factura
    from facturas where id = p_id for update;
  if not found then
    raise exception 'La factura no existe.';
  end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.anular') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.estado = 'Anulada' then
    raise exception 'Esta factura ya está anulada.';
  end if;

  perform 1 from productos
   where id in (select producto_id from factura_detalles where factura_id = p_id)
   for update;

  select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
    into v_items_agg
    from (select producto_id, sum(cantidad) as cantidad
            from factura_detalles where factura_id = p_id group by producto_id) x;

  perform public._revertir_venta_productos(
    v_items_agg,
    'Entrada compensatoria por anulación de la factura ' || coalesce(v_factura.numero_factura, '')
  );

  update facturas set estado = 'Anulada' where id = p_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 7) Permisos de ejecución (solo authenticated, igual que crear_cotizacion_admin
--    y cambiar_estado_cotizacion — sin acceso anónimo).
-- ----------------------------------------------------------------------------
revoke all on function public.crear_factura_desde_cotizacion(bigint) from public;
grant execute on function public.crear_factura_desde_cotizacion(bigint) to authenticated;

revoke all on function public.crear_factura_pos(text, text, date, text, jsonb) from public;
grant execute on function public.crear_factura_pos(text, text, date, text, jsonb) to authenticated;

revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;
