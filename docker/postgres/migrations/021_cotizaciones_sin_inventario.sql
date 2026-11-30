-- Las cotizaciones son documentos informativos: no reservan ni mueven stock.
-- El movimiento físico ocurre únicamente al emitir una factura.
-- También se aplica el piso de costo a los descuentos de la vitrina pública.

create or replace function public.precio_sugerido_cotizacion(
  p_producto_id bigint,
  p_sucursal_id bigint,
  p_fecha date,
  p_cantidad integer
)
returns numeric
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_producto record;
  v_costo numeric(12,2);
  v_descuento numeric(12,2);
begin
  select id,nombre,tipo,round(precio_venta,2) precio_venta
    into v_producto from productos where id=p_producto_id and estado='Activo';
  if not found then raise exception 'Uno o más productos no están disponibles.'; end if;

  select case when v_producto.tipo='Servicio' then 0 else coalesce(round(
    sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2
  ),0) end into v_costo
  from entradas e
  where e.producto_id=p_producto_id and e.sucursal_id=p_sucursal_id
    and e.fecha<=p_fecha
    and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%';
  v_costo := coalesce(v_costo,0);

  if v_producto.precio_venta<v_costo then
    raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',
      v_producto.nombre,to_char(v_costo,'FM999999999990.00');
  end if;

  v_descuento := round(v_producto.precio_venta*(case
    when p_cantidad>=24 then 0.85 when p_cantidad>=12 then 0.90
    when p_cantidad>=6 then 0.95 else 1 end),2);
  return greatest(v_descuento,v_costo);
end;
$$;

revoke all on function public.precio_sugerido_cotizacion(bigint,bigint,date,integer) from public,anon,authenticated;

create or replace function public.inventario_disponible_venta(p_sucursal_id bigint,p_producto_id bigint)
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select greatest(coalesce(i.cantidad,0)-coalesce((
    select sum(d.cantidad_aprobada)
    from solicitud_transferencia_detalles d
    join solicitudes_transferencia st on st.id=d.solicitud_id
    where d.producto_id=p_producto_id and st.sucursal_origen_id=p_sucursal_id
      and st.estado in ('Aprobada','Aprobada parcialmente')
  ),0),0)::bigint
  from productos p
  left join inventario_sucursal i on i.producto_id=p.id and i.sucursal_id=p_sucursal_id
  where p.id=p_producto_id;
$$;

revoke all on function public.inventario_disponible_venta(bigint,bigint) from public,anon,authenticated;

create or replace function public.stock_disponible_por_producto()
returns table(producto_id bigint,reservado bigint,disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  with transferencias as (
    select d.producto_id,sum(d.cantidad_aprobada)::bigint cantidad
    from solicitud_transferencia_detalles d
    join solicitudes_transferencia st on st.id=d.solicitud_id
    where st.sucursal_origen_id=public.mi_sucursal_id()
      and st.estado in ('Aprobada','Aprobada parcialmente')
    group by d.producto_id
  )
  select p.id,case when p.tipo='Servicio' then 0 else coalesce(t.cantidad,0) end,
    case when p.tipo='Servicio' then 0 else greatest(coalesce(i.cantidad,0)-coalesce(t.cantidad,0),0) end
  from productos p
  left join inventario_sucursal i on i.producto_id=p.id and i.sucursal_id=public.mi_sucursal_id()
  left join transferencias t on t.producto_id=p.id;
$$;

create or replace function public.stock_disponible_por_producto_publico(p_empresa_id bigint)
returns table(producto_id bigint,reservado bigint,disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  with principal as (
    select id from sucursales where empresa_id=p_empresa_id and es_principal and estado='Activa' limit 1
  ), transferencias as (
    select d.producto_id,sum(d.cantidad_aprobada)::bigint cantidad
    from solicitud_transferencia_detalles d
    join solicitudes_transferencia st on st.id=d.solicitud_id
    join principal sp on sp.id=st.sucursal_origen_id
    where st.estado in ('Aprobada','Aprobada parcialmente') group by d.producto_id
  )
  select p.id,
    case when p.tipo='Servicio' then 0 else coalesce(t.cantidad,0) end,
    case when p.tipo='Servicio' then 0 else greatest(coalesce(i.cantidad,0)-coalesce(t.cantidad,0),0) end
  from productos p
  left join principal sp on true
  left join inventario_sucursal i on i.sucursal_id=sp.id and i.producto_id=p.id
  left join transferencias t on t.producto_id=p.id
  where p.empresa_id=p_empresa_id and p.estado='Activo'
    and exists(select 1 from empresas e where e.id=p_empresa_id and e.estado='Activa');
$$;

revoke all on function public.stock_disponible_por_producto_publico(bigint) from public;
grant execute on function public.stock_disponible_por_producto_publico(bigint) to anon,authenticated;

create or replace function public.crear_cotizacion_admin(
  p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb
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
  v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null or not public.tiene_permiso(v_empresa_id,'cotizaciones.crear') then raise exception 'No autorizado.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=v_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;

  select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int,
    'precio_unitario_historico',case when it ? 'precio_unitario_historico' then round((it->>'precio_unitario_historico')::numeric,2)
      else public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int) end))
    into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(nombre,telefono) values(coalesce(nullif(btrim(coalesce(p_cliente_nombre,'')),''),'Cliente sin especificar'),coalesce(nullif(btrim(coalesce(p_cliente_telefono,'')),''),'N/D')) returning id into v_cliente_id;
  v_anio:=to_char(p_fecha,'YYYY'); perform pg_advisory_xact_lock(hashtext('cotizacion_numero:'||v_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int),0)+1 into v_next from cotizaciones where empresa_id=v_empresa_id and numero_cotizacion like 'COT-'||v_anio||'-%';
  v_numero:='COT-'||v_anio||'-'||lpad(v_next::text,3,'0');
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(numero_cotizacion,fecha,cliente_id,subtotal,total,observaciones,estado,sucursal_id)
    values(v_numero,p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),'Pendiente',v_sucursal_id) returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_cot_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,
      round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('cotizacion',v_numero,p_fecha,v_items_precio);
  return v_numero;
end;
$$;

create or replace function public.crear_cotizacion_publica(
  p_empresa_id bigint,p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sucursal_id bigint; v_cliente_id bigint; v_cot_id bigint; v_numero text;
  v_anio text; v_next int; v_items_precio jsonb; v_subtotal numeric(12,2);
begin
  if not exists(select 1 from empresas where id=p_empresa_id and estado='Activa') then raise exception 'Esta tienda no está disponible.'; end if;
  select id into v_sucursal_id from sucursales where empresa_id=p_empresa_id and es_principal and estado='Activa' limit 1;
  if v_sucursal_id is null then raise exception 'Esta tienda no tiene una sucursal principal disponible.'; end if;
  if coalesce(btrim(p_cliente_nombre),'')='' or coalesce(btrim(p_cliente_telefono),'')='' then raise exception 'Nombre y teléfono son obligatorios.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=p_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(select 1 from (select (it->>'producto_id')::bigint id,sum((it->>'cantidad')::int) cantidad from jsonb_array_elements(p_items) it group by 1) x
    join productos p on p.id=x.id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_sucursal_id,x.id))
  then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;

  select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int,
    'precio_unitario_historico',public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int)))
    into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(empresa_id,nombre,telefono) values(p_empresa_id,btrim(p_cliente_nombre),btrim(p_cliente_telefono)) returning id into v_cliente_id;
  v_anio:=to_char(p_fecha,'YYYY'); perform pg_advisory_xact_lock(hashtext('cotizacion_numero:'||p_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int),0)+1 into v_next from cotizaciones where empresa_id=p_empresa_id and numero_cotizacion like 'COT-'||v_anio||'-%';
  v_numero:='COT-'||v_anio||'-'||lpad(v_next::text,3,'0');
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(empresa_id,sucursal_id,numero_cotizacion,fecha,cliente_id,subtotal,total,observaciones,estado)
    values(p_empresa_id,v_sucursal_id,v_numero,p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),'Pendiente') returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_cot_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,
      round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(v_items_precio) it;
  return v_numero;
end;
$$;

revoke all on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) to anon,authenticated;

create or replace function public.cambiar_estado_cotizacion(p_id bigint,p_nuevo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_cotizacion record;
begin
  if p_nuevo not in ('Pendiente','Aprobada','Rechazada') then raise exception 'Estado inválido.'; end if;
  select id,empresa_id,sucursal_id,estado into v_cotizacion from cotizaciones where id=p_id for update;
  if not found then raise exception 'Cotización no encontrada.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id,'cotizaciones.cambiar_estado') then raise exception 'No autorizado.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado=p_nuevo then return; end if;
  update cotizaciones set estado=p_nuevo where id=p_id;
end;
$$;

create or replace function public.crear_factura_desde_cotizacion(p_cotizacion_id bigint)
returns text language plpgsql security definer set search_path=public as $$
declare v_cotizacion record; v_factura_id bigint; v_numero text; v_items jsonb;
begin
  select id,empresa_id,sucursal_id,cliente_id,subtotal,total,estado into v_cotizacion from cotizaciones where id=p_cotizacion_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado<>'Aprobada' then raise exception 'Solo se puede facturar una cotización Aprobada.'; end if;
  if exists(select 1 from facturas where cotizacion_id=p_cotizacion_id and estado='Emitida') then raise exception 'Esta cotización ya tiene una factura emitida.'; end if;
  perform 1 from productos where id in(select producto_id from cotizacion_detalles where cotizacion_id=p_cotizacion_id) order by id for update;
  perform 1 from inventario_sucursal where sucursal_id=v_cotizacion.sucursal_id and producto_id in(select producto_id from cotizacion_detalles where cotizacion_id=p_cotizacion_id) order by producto_id for update;
  if exists(select 1 from (select producto_id,sum(cantidad)::int cantidad from cotizacion_detalles where cotizacion_id=p_cotizacion_id group by producto_id) x
    join productos p on p.id=x.producto_id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_cotizacion.sucursal_id,x.producto_id))
  then raise exception 'No hay stock disponible suficiente para facturar esta cotización.'; end if;
  insert into facturas(fecha,cliente_id,cotizacion_id,subtotal,total,sucursal_id) values(current_date,v_cotizacion.cliente_id,p_cotizacion_id,v_cotizacion.subtotal,v_cotizacion.total,v_cotizacion.sucursal_id)
    returning id,numero_factura into v_factura_id,v_numero;
  insert into factura_detalles(factura_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_factura_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea from cotizacion_detalles where cotizacion_id=p_cotizacion_id;
  select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad,'precio_unitario_historico',precio_unitario_historico)) into v_items
    from factura_detalles where factura_id=v_factura_id;
  perform public.aplicar_precios_documento_interno('factura',v_numero,current_date,v_items);
  perform public._registrar_venta_productos((select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad))
    from (select producto_id,sum(cantidad) cantidad from factura_detalles where factura_id=v_factura_id group by producto_id) x),'Venta por factura '||v_numero||' desde cotización');
  return v_numero;
end;
$$;

create or replace function public.crear_factura_pos(p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb)
returns text language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint; v_factura_id bigint; v_numero text; v_subtotal numeric(12,2); v_items_precio jsonb;
begin
  v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null or not public.tiene_permiso(v_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La factura debe incluir al menos un ítem.'; end if;
  if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
  perform 1 from productos where id in(select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it) order by id for update;
  perform 1 from inventario_sucursal where sucursal_id=v_sucursal_id and producto_id in(select distinct (it->>'producto_id')::bigint from jsonb_array_elements(p_items) it) order by producto_id for update;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=v_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(select 1 from (select (it->>'producto_id')::bigint id,sum((it->>'cantidad')::int) cantidad from jsonb_array_elements(p_items) it group by 1) x
    join productos p on p.id=x.id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_sucursal_id,x.id))
  then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;
  select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int,'precio_unitario_historico',
    case when it ? 'precio_unitario_historico' then round((it->>'precio_unitario_historico')::numeric,2)
      else public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int) end)) into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(nombre,telefono) values(coalesce(nullif(btrim(coalesce(p_cliente_nombre,'')),''),'Cliente sin especificar'),coalesce(nullif(btrim(coalesce(p_cliente_telefono,'')),''),'N/D')) returning id into v_cliente_id;
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into facturas(fecha,cliente_id,subtotal,total,observaciones,sucursal_id) values(p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),v_sucursal_id) returning id,numero_factura into v_factura_id,v_numero;
  insert into factura_detalles(factura_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_factura_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('factura',v_numero,p_fecha,v_items_precio);
  perform public._registrar_venta_productos((select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int)) from jsonb_array_elements(v_items_precio) it),'Venta directa — factura '||v_numero);
  return v_numero;
end;
$$;

create or replace function public.anular_factura(p_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_items jsonb;
begin
  select id,empresa_id,sucursal_id,numero_factura,estado into v_factura from facturas where id=p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.anular') then raise exception 'No autorizado.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado='Anulada' then raise exception 'Esta factura ya está anulada.'; end if;
  perform 1 from productos where id in(select producto_id from factura_detalles where factura_id=p_id) order by id for update;
  select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad)) into v_items
    from (select producto_id,sum(cantidad) cantidad from factura_detalles where factura_id=p_id group by producto_id) x;
  perform public._revertir_venta_productos(v_items,'Entrada compensatoria por anulación de la factura '||coalesce(v_factura.numero_factura,''));
  update factura_pagos set estado='Anulado' where factura_id=p_id and estado='Activo';
  update facturas set estado='Anulada' where id=p_id;
end;
$$;

revoke all on function public.crear_cotizacion_admin(text,text,date,text,jsonb) from public;
grant execute on function public.crear_cotizacion_admin(text,text,date,text,jsonb) to authenticated;
revoke all on function public.cambiar_estado_cotizacion(bigint,text) from public;
grant execute on function public.cambiar_estado_cotizacion(bigint,text) to authenticated;
revoke all on function public.crear_factura_desde_cotizacion(bigint) from public;
grant execute on function public.crear_factura_desde_cotizacion(bigint) to authenticated;
revoke all on function public.crear_factura_pos(text,text,date,text,jsonb) from public;
grant execute on function public.crear_factura_pos(text,text,date,text,jsonb) to authenticated;
revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;
