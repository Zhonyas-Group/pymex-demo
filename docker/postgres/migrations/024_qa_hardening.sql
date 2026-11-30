-- ============================================================================
-- 024 QA Hardening
-- ----------------------------------------------------------------------------
-- Correcciones detectadas en la auditoría QA 2026-09-06.
-- Idempotente donde es posible. No contiene DDL destructivo sobre datos.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. DAT-L12 — Índice faltante en factura_detalles(empresa_id)
-- ---------------------------------------------------------------------------
create index if not exists idx_facturadet_empresa
  on public.factura_detalles(empresa_id);

-- ---------------------------------------------------------------------------
-- 2. COR-C3 / DAT-M9 — Índice único cotizacion→factura solo para 'Emitida'
--    El anterior bloqueaba refacturar tras anular. El nuevo solo aplica a
--    facturas Emitidas, permitiendo una nueva factura si la anterior fue Anulada.
-- ---------------------------------------------------------------------------
drop index if exists public.idx_facturas_cotizacion_unica;
create unique index if not exists idx_facturas_cotizacion_emitida
  on public.facturas(cotizacion_id)
  where estado = 'Emitida' and cotizacion_id is not null;

-- ---------------------------------------------------------------------------
-- 3. COR-C1 / DAT-M10 — Columna tipo_movimiento en entradas
--    Permite filtrar entradas compensatorias por columna en lugar de texto libre.
-- ---------------------------------------------------------------------------
alter table public.entradas
  add column if not exists tipo_movimiento text
    not null default 'Compra'
    check (tipo_movimiento in ('Compra', 'Compensatoria', 'Ajuste', 'Transferencia'));

update public.entradas
  set tipo_movimiento = 'Compensatoria'
  where tipo_movimiento = 'Compra'
    and lower(coalesce(observaciones, '')) like 'entrada compensatoria%';

-- ---------------------------------------------------------------------------
-- 4. COR-M13 — registrar_pago_factura: filtrar pagos Anulados en el SUM
-- ---------------------------------------------------------------------------
create or replace function public.registrar_pago_factura(
  p_factura_id    bigint,
  p_monto         numeric,
  p_metodo_pago   text,
  p_fecha         date,
  p_observaciones text
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record;
  v_pagado  numeric(12,2);
  v_pago_id bigint;
begin
  select id, empresa_id, total, estado into v_factura
    from facturas where id = p_factura_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.registrar_pago') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.estado <> 'Emitida' then
    raise exception 'Solo se pueden registrar pagos sobre facturas Emitidas.';
  end if;
  if p_monto is null or p_monto <= 0 then
    raise exception 'El monto debe ser mayor que cero.';
  end if;

  select coalesce(sum(monto), 0) into v_pagado
    from factura_pagos
    where factura_id = p_factura_id and estado = 'Activo';

  if v_pagado + p_monto > v_factura.total then
    raise exception 'El monto excede el saldo pendiente de la factura.';
  end if;

  insert into factura_pagos (factura_id, fecha, monto, metodo_pago, observaciones)
  values (p_factura_id, p_fecha, p_monto,
          coalesce(nullif(btrim(coalesce(p_metodo_pago, '')), ''), 'Efectivo'),
          nullif(btrim(coalesce(p_observaciones, '')), ''))
  returning id into v_pago_id;

  return v_pago_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. COR-L16 — usar_cliente_existente_cotizacion: no eliminar "Cliente sin
--    especificar" al reasignar un cliente real.
-- ---------------------------------------------------------------------------
create or replace function public.usar_cliente_existente_cotizacion(p_numero text, p_cliente_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion      record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
begin
  select id, empresa_id, cliente_id into v_cotizacion
    from cotizaciones where numero_cotizacion = p_numero for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;

  select empresa_id into v_cliente_empresa from clientes where id = p_cliente_id;
  if not found or v_cliente_empresa <> v_cotizacion.empresa_id then
    raise exception 'El cliente seleccionado no pertenece a esta empresa.';
  end if;

  v_cliente_temporal := v_cotizacion.cliente_id;
  update cotizaciones set cliente_id = p_cliente_id where id = v_cotizacion.id;

  if v_cliente_temporal <> p_cliente_id
     and not exists (select 1 from clientes
                     where id = v_cliente_temporal and nombre = 'Cliente sin especificar')
     and not exists (select 1 from cotizaciones where cliente_id = v_cliente_temporal)
     and not exists (select 1 from facturas    where cliente_id = v_cliente_temporal)
     and not exists (select 1 from citas       where cliente_id = v_cliente_temporal)
  then
    delete from clientes where id = v_cliente_temporal;
  end if;
end;
$$;
revoke all on function public.usar_cliente_existente_cotizacion(text, bigint) from public;
grant execute on function public.usar_cliente_existente_cotizacion(text, bigint) to authenticated;

-- ---------------------------------------------------------------------------
-- 6. COR-H5 — Helpers de venta/reversa con fecha explícita (3er parámetro).
--    Las versiones de 2 parámetros de reservas.sql/021 quedan huérfanas pero
--    son inofensivas (revoke all las protege). Todos sus callers se redefinen
--    abajo para usar la nueva firma.
--    COR-C1 — _revertir_venta_productos establece tipo_movimiento='Compensatoria'.
-- ---------------------------------------------------------------------------
create or replace function public._registrar_venta_productos(
  p_items         jsonb,
  p_observaciones text,
  p_fecha         date
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  for r in
    select (it->>'producto_id')::bigint as producto_id,
           (it->>'cantidad')::int       as cantidad
    from jsonb_array_elements(p_items) it
  loop
    insert into salidas (fecha, producto_id, cantidad, motivo, observaciones)
    values (p_fecha, r.producto_id, r.cantidad, 'Venta', p_observaciones);
    update productos
       set cantidad_disponible = cantidad_disponible - r.cantidad,
           actualizado_en = now()
     where id = r.producto_id;
  end loop;
end;
$$;
revoke all on function public._registrar_venta_productos(jsonb, text, date)
  from public, anon, authenticated;

create or replace function public._revertir_venta_productos(
  p_items         jsonb,
  p_observaciones text,
  p_fecha         date
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  for r in
    select (it->>'producto_id')::bigint as producto_id,
           (it->>'cantidad')::int       as cantidad
    from jsonb_array_elements(p_items) it
  loop
    insert into entradas (fecha, producto_id, cantidad, precio_compra_historico,
                          observaciones, tipo_movimiento)
    values (
      p_fecha, r.producto_id, r.cantidad,
      coalesce((select e.precio_compra_historico from entradas e
                 where e.producto_id = r.producto_id order by e.id desc limit 1), 0),
      p_observaciones,
      'Compensatoria'
    );
    update productos
       set cantidad_disponible = cantidad_disponible + r.cantidad,
           actualizado_en = now()
     where id = r.producto_id;
  end loop;
end;
$$;
revoke all on function public._revertir_venta_productos(jsonb, text, date)
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7. DAT-H4 + COR-C1 — precio_sugerido_cotizacion: mensaje con nombre del
--    producto y filtro por tipo_movimiento en lugar de texto de observaciones.
-- ---------------------------------------------------------------------------
create or replace function public.precio_sugerido_cotizacion(
  p_producto_id bigint,
  p_sucursal_id bigint,
  p_fecha       date,
  p_cantidad    integer
)
returns numeric
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_producto  record;
  v_costo     numeric(12,2);
  v_descuento numeric(12,2);
begin
  select id, nombre, tipo, estado, round(precio_venta, 2) precio_venta
    into v_producto from productos where id = p_producto_id;
  if not found or v_producto.estado <> 'Activo' then
    raise exception 'El producto "%" ya no está activo.',
      coalesce(v_producto.nombre, p_producto_id::text);
  end if;

  select case
    when v_producto.tipo = 'Servicio' then 0
    else coalesce(round(
      sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0),
    2), 0)
  end into v_costo
  from entradas e
  where e.producto_id = p_producto_id
    and e.sucursal_id = p_sucursal_id
    and e.fecha <= p_fecha
    and e.tipo_movimiento <> 'Compensatoria';
  v_costo := coalesce(v_costo, 0);

  if v_producto.precio_venta < v_costo then
    raise exception
      'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',
      v_producto.nombre, to_char(v_costo, 'FM999999999990.00');
  end if;

  v_descuento := round(v_producto.precio_venta * (case
    when p_cantidad >= 24 then 0.85
    when p_cantidad >= 12 then 0.90
    when p_cantidad >=  6 then 0.95
    else 1
  end), 2);
  return greatest(v_descuento, v_costo);
end;
$$;
revoke all on function public.precio_sugerido_cotizacion(bigint, bigint, date, integer)
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 8. DAT-C1 / SEC-H3 — empresa_id explícito en inserts de clientes.
--    COR-H5 — callers de _registrar/_revertir_venta_productos pasan p_fecha.
-- ---------------------------------------------------------------------------

-- 8a. crear_cotizacion_admin (redefinición de 021)
create or replace function public.crear_cotizacion_admin(
  p_cliente_nombre text, p_cliente_telefono text, p_fecha date,
  p_observaciones text, p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint; v_cot_id bigint;
  v_numero text; v_anio text; v_next int; v_items_precio jsonb; v_subtotal numeric(12,2);
begin
  v_empresa_id := public.mi_empresa_id(); v_sucursal_id := public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null
     or not public.tiene_permiso(v_empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id
                            from jsonb_array_elements(p_items) it) x
      join productos p on p.id = x.id and p.empresa_id = v_empresa_id and p.estado = 'Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;

  select jsonb_agg(jsonb_build_object(
    'producto_id', (it->>'producto_id')::bigint,
    'cantidad', (it->>'cantidad')::int,
    'precio_unitario_historico', case
      when it ? 'precio_unitario_historico'
        then round((it->>'precio_unitario_historico')::numeric, 2)
      else public.precio_sugerido_cotizacion(
             (it->>'producto_id')::bigint, v_sucursal_id, p_fecha, (it->>'cantidad')::int)
    end
  )) into v_items_precio from jsonb_array_elements(p_items) it;

  insert into clientes(empresa_id, nombre, telefono)
  values(
    v_empresa_id,
    coalesce(nullif(btrim(coalesce(p_cliente_nombre, '')), ''), 'Cliente sin especificar'),
    coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D')
  ) returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext('cotizacion_numero:' || v_empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int), 0) + 1
    into v_next from cotizaciones
    where empresa_id = v_empresa_id and numero_cotizacion like 'COT-' || v_anio || '-%';
  v_numero := 'COT-' || v_anio || '-' || lpad(v_next::text, 3, '0');

  select coalesce(sum((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric), 0)
    into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(numero_cotizacion, fecha, cliente_id, subtotal, total,
                           observaciones, estado, sucursal_id)
  values(v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
         nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente', v_sucursal_id)
  returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id, producto_id, cantidad,
                                  precio_unitario_historico, subtotal_linea)
    select v_cot_id, (it->>'producto_id')::bigint, (it->>'cantidad')::int,
           (it->>'precio_unitario_historico')::numeric,
           round((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric, 2)
    from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('cotizacion', v_numero, p_fecha, v_items_precio);
  return v_numero;
end;
$$;
revoke all on function public.crear_cotizacion_admin(text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_admin(text, text, date, text, jsonb) to authenticated;

-- 8b. crear_factura_pos (redefinición de 023): empresa_id explícito + p_fecha a helper
create or replace function public.crear_factura_pos(
  p_cliente_nombre text, p_cliente_telefono text, p_fecha date,
  p_observaciones text, p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint;
  v_factura_id bigint; v_numero text; v_subtotal numeric(12,2); v_items_precio jsonb;
begin
  v_empresa_id := public.mi_empresa_id(); v_sucursal_id := public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null
     or not public.tiene_permiso(v_empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La factura debe incluir al menos un ítem.';
  end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;
  perform 1 from productos
    where id in (select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it)
    order by id for update;
  perform 1 from inventario_sucursal
    where sucursal_id = v_sucursal_id
      and producto_id in (select distinct (it->>'producto_id')::bigint
                          from jsonb_array_elements(p_items) it)
    order by producto_id for update;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id
                            from jsonb_array_elements(p_items) it) x
      join productos p on p.id = x.id and p.empresa_id = v_empresa_id and p.estado = 'Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(
    select 1 from (
      select (it->>'producto_id')::bigint id, sum((it->>'cantidad')::int) cantidad
      from jsonb_array_elements(p_items) it group by 1
    ) x
    join productos p on p.id = x.id and p.tipo = 'Producto'
    where x.cantidad > public.inventario_disponible_venta(v_sucursal_id, x.id)
  ) then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;

  select jsonb_agg(jsonb_build_object(
    'producto_id', (it->>'producto_id')::bigint,
    'cantidad', (it->>'cantidad')::int,
    'precio_unitario_historico', case
      when it ? 'precio_unitario_historico'
        then round((it->>'precio_unitario_historico')::numeric, 2)
      else public.precio_sugerido_cotizacion(
             (it->>'producto_id')::bigint, v_sucursal_id, p_fecha, (it->>'cantidad')::int)
    end
  )) into v_items_precio from jsonb_array_elements(p_items) it;

  if p_cliente_nombre is null or btrim(p_cliente_nombre) = '' then
    select id into v_cliente_id from clientes
      where empresa_id = v_empresa_id and nombre = 'Cliente sin especificar' limit 1;
    if v_cliente_id is null then
      insert into clientes(empresa_id, nombre, telefono)
      values(v_empresa_id, 'Cliente sin especificar', 'N/D')
      returning id into v_cliente_id;
    end if;
  else
    insert into clientes(empresa_id, nombre, telefono)
    values(v_empresa_id, btrim(p_cliente_nombre),
           coalesce(nullif(btrim(coalesce(p_cliente_telefono, '')), ''), 'N/D'))
    returning id into v_cliente_id;
  end if;

  select coalesce(sum((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric), 0)
    into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into facturas(fecha, cliente_id, subtotal, total, observaciones, sucursal_id)
  values(p_fecha, v_cliente_id, v_subtotal, v_subtotal,
         nullif(btrim(coalesce(p_observaciones, '')), ''), v_sucursal_id)
  returning id, numero_factura into v_factura_id, v_numero;
  insert into factura_detalles(factura_id, producto_id, cantidad,
                               precio_unitario_historico, subtotal_linea)
    select v_factura_id, (it->>'producto_id')::bigint, (it->>'cantidad')::int,
           (it->>'precio_unitario_historico')::numeric,
           round((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric, 2)
    from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('factura', v_numero, p_fecha, v_items_precio);
  perform public._registrar_venta_productos(
    (select jsonb_agg(jsonb_build_object(
       'producto_id', (it->>'producto_id')::bigint,
       'cantidad', (it->>'cantidad')::int
     )) from jsonb_array_elements(v_items_precio) it),
    'Venta directa — factura ' || v_numero,
    p_fecha
  );
  return v_numero;
end;
$$;
revoke all on function public.crear_factura_pos(text, text, date, text, jsonb) from public;
grant execute on function public.crear_factura_pos(text, text, date, text, jsonb) to authenticated;

-- 8c. crear_factura_desde_cotizacion (COR-H5: fecha explícita al helper)
create or replace function public.crear_factura_desde_cotizacion(p_cotizacion_id bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion record; v_factura_id bigint; v_numero text; v_items jsonb;
begin
  select id, empresa_id, sucursal_id, cliente_id, subtotal, total, estado
    into v_cotizacion from cotizaciones where id = p_cotizacion_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;
  if v_cotizacion.sucursal_id <> public.mi_sucursal_id() then
    raise exception 'La cotización no pertenece a la sucursal activa.';
  end if;
  if v_cotizacion.estado <> 'Aprobada' then
    raise exception 'Solo se puede facturar una cotización Aprobada.';
  end if;
  if exists(select 1 from facturas
            where cotizacion_id = p_cotizacion_id and estado = 'Emitida') then
    raise exception 'Esta cotización ya tiene una factura emitida.';
  end if;
  perform 1 from productos
    where id in (select producto_id from cotizacion_detalles
                 where cotizacion_id = p_cotizacion_id)
    order by id for update;
  perform 1 from inventario_sucursal
    where sucursal_id = v_cotizacion.sucursal_id
      and producto_id in (select producto_id from cotizacion_detalles
                          where cotizacion_id = p_cotizacion_id)
    order by producto_id for update;
  if exists(
    select 1 from (
      select producto_id, sum(cantidad)::int cantidad
      from cotizacion_detalles where cotizacion_id = p_cotizacion_id group by producto_id
    ) x
    join productos p on p.id = x.producto_id and p.tipo = 'Producto'
    where x.cantidad > public.inventario_disponible_venta(v_cotizacion.sucursal_id, x.producto_id)
  ) then raise exception 'No hay stock disponible suficiente para facturar esta cotización.'; end if;

  insert into facturas(fecha, cliente_id, cotizacion_id, subtotal, total, sucursal_id)
  values(current_date, v_cotizacion.cliente_id, p_cotizacion_id,
         v_cotizacion.subtotal, v_cotizacion.total, v_cotizacion.sucursal_id)
  returning id, numero_factura into v_factura_id, v_numero;
  insert into factura_detalles(factura_id, producto_id, cantidad,
                               precio_unitario_historico, subtotal_linea)
    select v_factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea
    from cotizacion_detalles where cotizacion_id = p_cotizacion_id;
  select jsonb_agg(jsonb_build_object(
    'producto_id', producto_id, 'cantidad', cantidad,
    'precio_unitario_historico', precio_unitario_historico
  )) into v_items from factura_detalles where factura_id = v_factura_id;
  perform public.aplicar_precios_documento_interno('factura', v_numero, current_date, v_items);
  perform public._registrar_venta_productos(
    (select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
     from (select producto_id, sum(cantidad) cantidad
           from factura_detalles where factura_id = v_factura_id group by producto_id) x),
    'Venta por factura ' || v_numero || ' desde cotización',
    current_date
  );
  return v_numero;
end;
$$;
revoke all on function public.crear_factura_desde_cotizacion(bigint) from public;
grant execute on function public.crear_factura_desde_cotizacion(bigint) to authenticated;

-- 8d. anular_factura (COR-H5: fecha explícita al helper de reversa)
create or replace function public.anular_factura(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record; v_items jsonb;
begin
  select id, empresa_id, sucursal_id, numero_factura, estado
    into v_factura from facturas where id = p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.anular') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.sucursal_id <> public.mi_sucursal_id() then
    raise exception 'La factura no pertenece a la sucursal activa.';
  end if;
  if v_factura.estado = 'Anulada' then raise exception 'Esta factura ya está anulada.'; end if;
  perform 1 from productos
    where id in (select producto_id from factura_detalles where factura_id = p_id)
    order by id for update;
  select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
    into v_items
    from (select producto_id, sum(cantidad) cantidad
          from factura_detalles where factura_id = p_id group by producto_id) x;
  perform public._revertir_venta_productos(
    v_items,
    'Entrada compensatoria por anulación de la factura ' || coalesce(v_factura.numero_factura, ''),
    current_date
  );
  update factura_pagos set estado = 'Anulado' where factura_id = p_id and estado = 'Activo';
  update facturas set estado = 'Anulada' where id = p_id;
end;
$$;
revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;

-- ---------------------------------------------------------------------------
-- 9. COR-C1 — datos_financieros_mensuales: filtro por tipo_movimiento
--    (redefinición de 015_gastos_y_utilidad_operativa.sql)
-- ---------------------------------------------------------------------------
create or replace function public.datos_financieros_mensuales(p_mes date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_inicio date;
  v_fin date;
  v_inicio_anterior date;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;

  v_inicio := date_trunc('month', p_mes)::date;
  v_fin := (v_inicio + interval '1 month')::date;
  v_inicio_anterior := (v_inicio - interval '1 month')::date;

  return jsonb_build_object(
    'periodo', to_char(v_inicio, 'YYYY-MM'),
    'sucursal', (select jsonb_build_object('id', s.id, 'nombre', s.nombre)
                 from sucursales s where s.id = v_sucursal_id),
    'facturas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
        select f.*, c.nombre cliente,
          coalesce((select sum(p.monto) from factura_pagos p
                    where p.factura_id = f.id and p.estado = 'Activo'), 0) pagado,
          case when f.estado = 'Emitida'
            then greatest(f.total - coalesce((select sum(p.monto) from factura_pagos p
                                              where p.factura_id = f.id and p.estado = 'Activo'), 0), 0)
            else 0 end saldo_pendiente
        from facturas f left join clientes c on c.id = f.cliente_id
        where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
          and f.fecha >= v_inicio and f.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'pagos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
        select p.*, f.numero_factura, c.nombre cliente
        from factura_pagos p
        join facturas f on f.id = p.factura_id
        left join clientes c on c.id = f.cliente_id
        where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
          and p.estado = 'Activo' and p.fecha >= v_inicio and p.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'entradas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
        select e.*, p.codigo producto_codigo, p.nombre producto,
               e.cantidad * e.precio_compra_historico costo_total
        from entradas e join productos p on p.id = e.producto_id
        where e.empresa_id = v_empresa_id and e.sucursal_id = v_sucursal_id
          and e.fecha >= v_inicio and e.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'salidas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
        select s.*, p.codigo producto_codigo, p.nombre producto,
          case when s.motivo = 'Venta'
            then round(s.cantidad * coalesce((
              select sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0)
              from entradas e
              where e.producto_id = s.producto_id and e.sucursal_id = s.sucursal_id
                and e.fecha <= s.fecha
                and e.tipo_movimiento <> 'Compensatoria'
            ), 0), 2)
            else 0 end costo_venta
        from salidas s join productos p on p.id = s.producto_id
        where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id
          and s.fecha >= v_inicio and s.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'gastos', coalesce((
      select jsonb_agg(to_jsonb(g) order by g.fecha, g.id) from gastos g
      where g.empresa_id = v_empresa_id and g.sucursal_id = v_sucursal_id
        and g.fecha >= v_inicio and g.fecha < v_fin
    ), '[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas', coalesce((
        select sum(f.total) from facturas f
        where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
          and f.estado = 'Emitida' and f.fecha >= v_inicio_anterior and f.fecha < v_inicio
      ), 0),
      'compras', coalesce((
        select sum(e.cantidad * e.precio_compra_historico) from entradas e
        where e.empresa_id = v_empresa_id and e.sucursal_id = v_sucursal_id
          and e.fecha >= v_inicio_anterior and e.fecha < v_inicio
          and e.tipo_movimiento <> 'Compensatoria'
      ), 0),
      'costo_ventas', coalesce((
        select sum(round(s.cantidad * coalesce((
          select sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0)
          from entradas e
          where e.producto_id = s.producto_id and e.sucursal_id = s.sucursal_id
            and e.fecha <= s.fecha
            and e.tipo_movimiento <> 'Compensatoria'
        ), 0), 2))
        from salidas s
        where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id
          and s.motivo = 'Venta' and s.fecha >= v_inicio_anterior and s.fecha < v_inicio
      ), 0),
      'gastos', coalesce((
        select sum(g.monto) from gastos g
        where g.empresa_id = v_empresa_id and g.sucursal_id = v_sucursal_id
          and g.estado = 'Activo' and g.fecha >= v_inicio_anterior and g.fecha < v_inicio
      ), 0)
    )
  );
end;
$$;
revoke all on function public.datos_financieros_mensuales(date) from public;
grant execute on function public.datos_financieros_mensuales(date) to authenticated;

-- ---------------------------------------------------------------------------
-- 10. COR-C1 — datos_actividad_periodo: filtro por tipo_movimiento
--     (redefinición de 017_separacion_temporal_movimientos.sql)
-- ---------------------------------------------------------------------------
create or replace function public.datos_actividad_periodo(p_desde date, p_hasta date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_fin date;
  v_inicio_anterior date;
  v_inicio_instante timestamptz;
  v_fin_instante    timestamptz;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;
  if p_desde is null or p_hasta is null or p_hasta < p_desde or p_hasta - p_desde > 365 then
    raise exception 'El período debe contener entre 1 y 366 días.';
  end if;
  v_fin := p_hasta + 1;
  v_inicio_anterior := p_desde - (p_hasta - p_desde + 1);
  v_inicio_instante := p_desde::timestamp at time zone 'America/Santo_Domingo';
  v_fin_instante    := v_fin::timestamp   at time zone 'America/Santo_Domingo';

  return jsonb_build_object(
    'periodo', p_desde::text || '_' || p_hasta::text,
    'desde', p_desde,
    'hasta', p_hasta,
    'sucursal', (select jsonb_build_object('id', s.id, 'nombre', s.nombre)
                 from sucursales s where s.id = v_sucursal_id),
    'facturas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
      select f.*, c.nombre cliente,
        coalesce((select sum(p.monto) from factura_pagos p
                  where p.factura_id = f.id and p.estado = 'Activo'), 0) pagado,
        case when f.estado = 'Emitida'
          then greatest(f.total - coalesce((select sum(p.monto) from factura_pagos p
                                            where p.factura_id = f.id and p.estado = 'Activo'), 0), 0)
          else 0 end saldo_pendiente
      from facturas f left join clientes c on c.id = f.cliente_id
      where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
        and f.fecha >= p_desde and f.fecha < v_fin
    ) x), '[]'::jsonb),
    'pagos', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.id) from (
      select p.*, f.numero_factura, c.nombre cliente
      from factura_pagos p join facturas f on f.id = p.factura_id
      left join clientes c on c.id = f.cliente_id
      where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
        and p.estado = 'Activo' and p.fecha >= p_desde and p.fecha < v_fin
    ) x), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.creado_en, x.id) from (
      select e.*, p.codigo producto_codigo, p.nombre producto,
             e.cantidad * e.precio_compra_historico costo_total
      from entradas e join productos p on p.id = e.producto_id
      where e.empresa_id = v_empresa_id and e.sucursal_id = v_sucursal_id
        and e.fecha >= p_desde and e.fecha < v_fin
    ) x), '[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.creado_en, x.id) from (
      select s.*, p.codigo producto_codigo, p.nombre producto,
        case when s.motivo = 'Venta'
          then round(s.cantidad * coalesce((
            select sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0)
            from entradas e
            where e.producto_id = s.producto_id and e.sucursal_id = s.sucursal_id
              and (e.fecha < s.fecha or (e.fecha = s.fecha and e.creado_en <= s.creado_en))
              and e.tipo_movimiento <> 'Compensatoria'
          ), 0), 2)
          else 0 end costo_venta
      from salidas s join productos p on p.id = s.producto_id
      where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id
        and s.fecha >= p_desde and s.fecha < v_fin
    ) x), '[]'::jsonb),
    'gastos', coalesce((select jsonb_agg(to_jsonb(g) order by g.fecha, g.creado_en, g.id)
      from gastos g
      where g.empresa_id = v_empresa_id and g.sucursal_id = v_sucursal_id
        and g.fecha >= p_desde and g.fecha < v_fin), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.creado_en, x.id) from (
      select c.*, cl.nombre cliente from cotizaciones c
      left join clientes cl on cl.id = c.cliente_id
      where c.empresa_id = v_empresa_id and c.sucursal_id = v_sucursal_id
        and c.fecha >= p_desde and c.fecha < v_fin
    ) x), '[]'::jsonb),
    'citas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha, x.hora_inicio, x.id) from (
      select c.*, cl.nombre cliente, p.nombre servicio from citas c
      left join clientes cl on cl.id = c.cliente_id
      left join productos p on p.id = c.producto_id
      where c.empresa_id = v_empresa_id and c.sucursal_id = v_sucursal_id
        and c.fecha >= p_desde and c.fecha < v_fin
    ) x), '[]'::jsonb),
    'transferencias', coalesce((select jsonb_agg(to_jsonb(x) order by x.creado_en, x.id) from (
      select t.*, ss.nombre sucursal_solicitante, so.nombre sucursal_origen,
        (select jsonb_agg(jsonb_build_object(
           'producto', p.nombre,
           'cantidad_solicitada', d.cantidad_solicitada,
           'cantidad_aprobada', d.cantidad_aprobada
         ) order by d.id)
         from solicitud_transferencia_detalles d join productos p on p.id = d.producto_id
         where d.solicitud_id = t.id) detalles
      from solicitudes_transferencia t
      join sucursales ss on ss.id = t.sucursal_solicitante_id
      join sucursales so on so.id = t.sucursal_origen_id
      where t.empresa_id = v_empresa_id
        and (t.sucursal_solicitante_id = v_sucursal_id or t.sucursal_origen_id = v_sucursal_id)
        and t.creado_en >= v_inicio_instante and t.creado_en < v_fin_instante
    ) x), '[]'::jsonb),
    'clientes_nuevos', coalesce((
      select jsonb_agg(to_jsonb(c) order by c.creado_en, c.id) from clientes c
      where c.empresa_id = v_empresa_id
        and c.creado_en >= v_inicio_instante and c.creado_en < v_fin_instante
    ), '[]'::jsonb),
    'productos_nuevos', coalesce((
      select jsonb_agg(to_jsonb(p) order by p.creado_en, p.id) from productos p
      where p.empresa_id = v_empresa_id
        and p.creado_en >= v_inicio_instante and p.creado_en < v_fin_instante
    ), '[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas', coalesce((
        select sum(f.total) from facturas f
        where f.empresa_id = v_empresa_id and f.sucursal_id = v_sucursal_id
          and f.estado = 'Emitida' and f.fecha >= v_inicio_anterior and f.fecha < p_desde
      ), 0),
      'costo_ventas', coalesce((
        select sum(round(s.cantidad * coalesce((
          select sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0)
          from entradas e
          where e.producto_id = s.producto_id and e.sucursal_id = s.sucursal_id
            and (e.fecha < s.fecha or (e.fecha = s.fecha and e.creado_en <= s.creado_en))
            and e.tipo_movimiento <> 'Compensatoria'
        ), 0), 2))
        from salidas s
        where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id
          and s.motivo = 'Venta' and s.fecha >= v_inicio_anterior and s.fecha < p_desde
      ), 0),
      'gastos', coalesce((
        select sum(g.monto) from gastos g
        where g.empresa_id = v_empresa_id and g.sucursal_id = v_sucursal_id
          and g.estado = 'Activo' and g.fecha >= v_inicio_anterior and g.fecha < p_desde
      ), 0)
    )
  );
end;
$$;
revoke all on function public.datos_actividad_periodo(date, date) from public;
grant execute on function public.datos_actividad_periodo(date, date) to authenticated;

-- ---------------------------------------------------------------------------
-- 11. COR-M9 — datos_reportes: versión canónica con sucursal activa y
--     stock_disponible (de 006_sucursales.sql, supersede la de 004).
-- ---------------------------------------------------------------------------
create or replace function public.datos_reportes()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id  bigint;
  v_sucursal_id bigint;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then
    raise exception 'Tu usuario no tiene una sucursal activa.';
  end if;

  return jsonb_build_object(
    'productos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.id)
      from (
        select p.*,
          coalesce(i.cantidad, 0)::int as cantidad_disponible,
          p.cantidad_disponible::int   as cantidad_consolidada,
          greatest(
            coalesce(i.cantidad, 0) - coalesce((
              select sum(cd.cantidad)
              from cotizacion_detalles cd
              join cotizaciones c on c.id = cd.cotizacion_id
              where cd.producto_id = p.id
                and c.sucursal_id = v_sucursal_id
                and c.estado = 'Pendiente'
            ), 0),
            0
          )::int as stock_disponible
        from productos p
        left join inventario_sucursal i
          on i.producto_id = p.id and i.sucursal_id = v_sucursal_id
        where p.empresa_id = v_empresa_id
      ) x
    ), '[]'::jsonb),
    'entradas',     coalesce((select jsonb_agg(e order by e.id)
                              from entradas e
                              where e.empresa_id = v_empresa_id
                                and e.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'salidas',      coalesce((select jsonb_agg(s order by s.id)
                              from salidas s
                              where s.empresa_id = v_empresa_id
                                and s.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(c order by c.id)
                              from cotizaciones c
                              where c.empresa_id = v_empresa_id
                                and c.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'clientes',     coalesce((select jsonb_agg(c order by lower(c.apellidos), lower(c.nombres), c.id)
                              from clientes c
                              where c.empresa_id = v_empresa_id), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.datos_reportes() from public;
grant execute on function public.datos_reportes() to authenticated;

-- ---------------------------------------------------------------------------
-- 12. DAT-H6 — Trigger BEFORE UPDATE en salidas (coherencia sucursal/empresa)
-- ---------------------------------------------------------------------------
create or replace function public.validar_salida_sucursal_empresa()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint;
begin
  select empresa_id into v_empresa_id from sucursales where id = new.sucursal_id;
  if v_empresa_id is null or v_empresa_id <> new.empresa_id then
    raise exception 'La sucursal no pertenece a la empresa de la salida.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_salidas_validar_sucursal_update on public.salidas;
create trigger trg_salidas_validar_sucursal_update
  before update on public.salidas
  for each row execute function public.validar_salida_sucursal_empresa();

-- ---------------------------------------------------------------------------
-- 13. DAT-M8 — Trigger BEFORE UPDATE en factura_detalles (coherencia empresa)
-- ---------------------------------------------------------------------------
create or replace function public.validar_facturadet_empresa()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint;
begin
  select empresa_id into v_empresa_id from facturas where id = new.factura_id;
  if v_empresa_id is null or v_empresa_id <> new.empresa_id then
    raise exception 'El detalle no pertenece a la empresa de la factura.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_facturadet_validar_empresa_update on public.factura_detalles;
create trigger trg_facturadet_validar_empresa_update
  before update on public.factura_detalles
  for each row execute function public.validar_facturadet_empresa();
