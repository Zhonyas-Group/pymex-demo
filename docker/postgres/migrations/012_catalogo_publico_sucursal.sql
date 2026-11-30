-- Corrige la creación de cotizaciones desde la vitrina pública y alinea su
-- disponibilidad con la sucursal principal de la empresa.

create or replace function public.stock_disponible_por_producto_publico(p_empresa_id bigint)
returns table(producto_id bigint, reservado bigint, disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  with principal as (
    select s.id
      from sucursales s
     where s.empresa_id = p_empresa_id
       and s.es_principal
       and s.estado = 'Activa'
     limit 1
  ), reservas_cotizaciones as (
    select cd.producto_id, sum(cd.cantidad)::bigint as cantidad
      from cotizacion_detalles cd
      join cotizaciones c on c.id = cd.cotizacion_id
      join principal sp on sp.id = c.sucursal_id
     where c.estado = 'Pendiente'
     group by cd.producto_id
  ), reservas_transferencias as (
    select d.producto_id, sum(d.cantidad_aprobada)::bigint as cantidad
      from solicitud_transferencia_detalles d
      join solicitudes_transferencia st on st.id = d.solicitud_id
      join principal sp on sp.id = st.sucursal_origen_id
     where st.estado in ('Aprobada', 'Aprobada parcialmente')
     group by d.producto_id
  )
  select p.id,
         case when p.tipo = 'Servicio' then 0
              else coalesce(rc.cantidad, 0) + coalesce(rt.cantidad, 0)
          end::bigint as reservado,
         case when p.tipo = 'Servicio' then 0
              else greatest(
                coalesce(i.cantidad, 0) - coalesce(rc.cantidad, 0) - coalesce(rt.cantidad, 0),
                0
              )
          end::bigint as disponible
    from productos p
    left join principal sp on true
    left join inventario_sucursal i on i.sucursal_id = sp.id and i.producto_id = p.id
    left join reservas_cotizaciones rc on rc.producto_id = p.id
    left join reservas_transferencias rt on rt.producto_id = p.id
   where p.empresa_id = p_empresa_id
     and p.estado = 'Activo'
     and exists (
       select 1 from empresas e
        where e.id = p_empresa_id and e.estado = 'Activa'
     );
$$;

revoke all on function public.stock_disponible_por_producto_publico(bigint) from public;
grant execute on function public.stock_disponible_por_producto_publico(bigint) to anon, authenticated;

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
  v_empresa_id   bigint;
  v_sucursal_id  bigint;
  v_anio         text;
  v_cliente_id   bigint;
  v_cot_id       bigint;
  v_numero       text;
  v_next         int;
  v_subtotal     numeric(12,2);
  v_distintas    int;
  v_activas      int;
begin
  select e.id into v_empresa_id
    from empresas e
   where e.id = p_empresa_id and e.estado = 'Activa';
  if v_empresa_id is null then
    raise exception 'Esta tienda no está disponible.';
  end if;

  select s.id into v_sucursal_id
    from sucursales s
   where s.empresa_id = v_empresa_id
     and s.es_principal
     and s.estado = 'Activa'
   limit 1;
  if v_sucursal_id is null then
    raise exception 'Esta tienda no tiene una sucursal principal disponible.';
  end if;

  if coalesce(btrim(p_cliente_nombre), '') = ''
     or coalesce(btrim(p_cliente_telefono), '') = '' then
    raise exception 'Nombre y teléfono son obligatorios.';
  end if;
  if p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) it
     where (it->>'cantidad')::int <= 0
  ) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;

  -- El bloqueo por producto serializa dos cotizaciones públicas concurrentes;
  -- el bloqueo del inventario protege la disponibilidad física de la sucursal.
  perform 1
    from productos p
   where p.id in (
     select distinct (it->>'producto_id')::bigint
       from jsonb_array_elements(p_items) it
   )
   order by p.id
   for update;

  perform 1
    from inventario_sucursal i
   where i.sucursal_id = v_sucursal_id
     and i.producto_id in (
       select distinct (it->>'producto_id')::bigint
         from jsonb_array_elements(p_items) it
     )
   order by i.producto_id
   for update;

  v_distintas := (
    select count(distinct (it->>'producto_id')::bigint)
      from jsonb_array_elements(p_items) it
  );
  select count(*) into v_activas
    from (
      select distinct (it->>'producto_id')::bigint as producto_id
        from jsonb_array_elements(p_items) it
    ) req
    join productos p on p.id = req.producto_id
                    and p.estado = 'Activo'
                    and p.empresa_id = v_empresa_id;
  if v_activas <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  if exists (
    select 1
      from (
        select (it->>'producto_id')::bigint as producto_id,
               sum((it->>'cantidad')::int) as pedido
          from jsonb_array_elements(p_items) it
         group by 1
      ) req
      join productos p on p.id = req.producto_id and p.tipo = 'Producto'
      left join inventario_sucursal i
        on i.sucursal_id = v_sucursal_id and i.producto_id = req.producto_id
     where req.pedido > coalesce(i.cantidad, 0)
       - coalesce((
           select sum(cd.cantidad)
             from cotizacion_detalles cd
             join cotizaciones c on c.id = cd.cotizacion_id
            where cd.producto_id = req.producto_id
              and c.sucursal_id = v_sucursal_id
              and c.estado = 'Pendiente'
         ), 0)
       - coalesce((
           select sum(d.cantidad_aprobada)
             from solicitud_transferencia_detalles d
             join solicitudes_transferencia st on st.id = d.solicitud_id
            where d.producto_id = req.producto_id
              and st.sucursal_origen_id = v_sucursal_id
              and st.estado in ('Aprobada', 'Aprobada parcialmente')
         ), 0)
  ) then
    raise exception 'No hay stock disponible suficiente para uno o más productos.';
  end if;

  -- En una solicitud anónima no existe mi_empresa_id(); ambos valores deben
  -- quedar explícitos para no depender de los triggers de una sesión interna.
  insert into clientes (empresa_id, nombre, telefono)
  values (v_empresa_id, btrim(p_cliente_nombre), btrim(p_cliente_telefono))
  returning id into v_cliente_id;

  v_anio := to_char(p_fecha, 'YYYY');
  perform pg_advisory_xact_lock(hashtext(
    'cotizacion_numero:' || v_empresa_id::text || ':' || v_anio
  ));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int), 0) + 1
    into v_next
    from cotizaciones
   where empresa_id = v_empresa_id
     and numero_cotizacion like 'COT-' || v_anio || '-%';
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

  insert into cotizaciones (
    empresa_id, sucursal_id, numero_cotizacion, fecha, cliente_id,
    subtotal, total, observaciones, estado
  ) values (
    v_empresa_id, v_sucursal_id, v_numero, p_fecha, v_cliente_id,
    v_subtotal, v_subtotal,
    nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente'
  )
  returning id into v_cot_id;

  insert into cotizacion_detalles (
    cotizacion_id, producto_id, cantidad,
    precio_unitario_historico, subtotal_linea
  )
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
    join productos p on p.id = (it->>'producto_id')::bigint;

  return v_numero;
end;
$$;

revoke all on function public.crear_cotizacion_publica(bigint, text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint, text, text, date, text, jsonb) to anon, authenticated;
