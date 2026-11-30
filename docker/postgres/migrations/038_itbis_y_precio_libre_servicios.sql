-- ITBIS opcional por documento y precio libre para servicios.
-- El costo estimado del servicio se conserva como instantánea para márgenes,
-- pero no limita el precio acordado. Los productos físicos mantienen el piso
-- de costo y el tope de precio de lista.

alter table public.cotizaciones
  add column if not exists aplica_itbis boolean not null default false,
  add column if not exists itbis numeric(12,2) not null default 0
    check (itbis >= 0);

alter table public.facturas
  add column if not exists aplica_itbis boolean not null default false,
  add column if not exists itbis numeric(12,2) not null default 0
    check (itbis >= 0);

create or replace function public.precio_sugerido_cotizacion(
  p_producto_id bigint,p_sucursal_id bigint,p_fecha date,p_cantidad integer
) returns numeric language plpgsql security definer set search_path=public stable as $$
declare v_producto record; v_costo numeric(12,2); v_factor numeric;
begin
  select tipo,precio_venta into v_producto from productos where id=p_producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if v_producto.tipo='Servicio' then return round(v_producto.precio_venta,2); end if;
  select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0)
    into v_costo from entradas where producto_id=p_producto_id and sucursal_id=p_sucursal_id
      and fecha<=p_fecha and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%';
  v_factor:=case when p_cantidad>=24 then .85 when p_cantidad>=12 then .90 when p_cantidad>=6 then .95 else 1 end;
  return greatest(round(v_producto.precio_venta*v_factor,2),coalesce(v_costo,0));
end; $$;

create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,p_numero text,p_fecha date,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_documento record; v_item jsonb; v_producto record;
  v_precio numeric(12,2); v_costo numeric(12,2); v_cantidad int; v_actualizadas int;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Debe agregar al menos un artículo.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id,case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end) then raise exception 'No autorizado.'; end if;
  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id for update;
  else
    select id,empresa_id,sucursal_id into v_documento from facturas where numero_factura=p_numero and empresa_id=v_empresa_id for update;
  end if;
  if not found then raise exception 'El documento no existe.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado
      into v_producto from productos where id=(v_item->>'producto_id')::bigint and empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;
    v_cantidad:=(v_item->>'cantidad')::int;
    if v_producto.tipo='Servicio' and v_cantidad<>1 then raise exception 'Los servicios no admiten cantidades.'; end if;
    if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
    else select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0) into v_costo
      from entradas where producto_id=v_producto.id and sucursal_id=v_documento.sucursal_id and fecha<=p_fecha
        and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%'; end if;
    v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
    if v_precio<0 then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
    if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
    if v_producto.tipo='Producto' and v_precio>v_producto.precio_venta then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00'); end if;
    if p_tipo='cotizacion' then
      update cotizacion_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,subtotal_linea=round(v_cantidad*v_precio,2)
       where cotizacion_id=v_documento.id and producto_id=v_producto.id;
    else
      update factura_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,subtotal_linea=round(v_cantidad*v_precio,2)
       where factura_id=v_documento.id and producto_id=v_producto.id;
    end if;
    get diagnostics v_actualizadas=row_count;
    if v_actualizadas<>1 then raise exception 'No se pudo aplicar el precio a una línea del documento.'; end if;
  end loop;
  if p_tipo='cotizacion' then update cotizaciones set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from cotizacion_detalles where cotizacion_id=v_documento.id)x where id=v_documento.id;
  else update facturas set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from factura_detalles where factura_id=v_documento.id)x where id=v_documento.id; end if;
end; $$;

create or replace function public.editar_cotizacion(
 p_id bigint,p_cliente_id bigint,p_fecha date,p_observaciones text,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_actual bigint; v_estado text; v_subtotal numeric(12,2);
 v_distintas int; v_propios int; v_item jsonb; v_producto record; v_cantidad int;
 v_precio numeric(12,2); v_costo numeric(12,2); v_precio_lista numeric(12,2);
begin
 select empresa_id,sucursal_id,estado,cliente_id into v_empresa_id,v_sucursal_id,v_estado,v_cliente_actual from cotizaciones where id=p_id for update;
 if not found then raise exception 'Cotización no encontrada.'; end if;
 if not public.tiene_permiso(v_empresa_id,'cotizaciones.editar') then raise exception 'No autorizado.'; end if;
 if v_sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
 if v_estado<>'Pendiente' then raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
 if exists(select 1 from(select (it->>'producto_id')::bigint id,count(*) c from jsonb_array_elements(p_items) it group by 1)x where c>1) then raise exception 'Cada producto o servicio debe aparecer una sola vez.'; end if;
 v_distintas:=(select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items)it);
 select count(*) into v_propios from(select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items)it)req join productos p on p.id=req.id and p.empresa_id=v_empresa_id and p.estado='Activo';
 if v_propios<>v_distintas then raise exception 'Uno o más productos no están disponibles.'; end if;
 if p_cliente_id is not null and not exists(select 1 from clientes where id=p_cliente_id and empresa_id=v_empresa_id) then raise exception 'El cliente seleccionado no pertenece a esta empresa.'; end if;
 if p_cliente_id is not null and p_cliente_id<>v_cliente_actual and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then raise exception 'No se puede cambiar el cliente de una cotización con anticipos activos.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_cantidad:=(v_item->>'cantidad')::int;
  select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado into v_producto from productos where id=(v_item->>'producto_id')::bigint;
  if v_producto.tipo='Servicio' and v_cantidad<>1 then raise exception 'Los servicios no admiten cantidades.'; end if;
  v_precio_lista:=v_producto.precio_venta;
  if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
  else select coalesce(round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2),0) into v_costo from entradas e where e.producto_id=v_producto.id and e.sucursal_id=v_sucursal_id and e.fecha<=p_fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'; end if;
  v_costo:=coalesce(v_costo,0);
  if v_producto.tipo='Producto' and v_precio_lista<v_costo then raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
  if not(v_precio>=0) then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
  if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  if v_producto.tipo='Producto' and v_precio>v_precio_lista then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_precio_lista,'FM999999999990.00'); end if;
 end loop;
 delete from cotizacion_detalles where cotizacion_id=p_id;
 insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
 select p_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,round((it->>'precio_unitario_historico')::numeric,2),round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(p_items)it;
 select coalesce(sum(subtotal_linea),0) into v_subtotal from cotizacion_detalles where cotizacion_id=p_id;
 update cotizaciones set cliente_id=coalesce(p_cliente_id,cliente_id),fecha=p_fecha,observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),subtotal=v_subtotal,total=v_subtotal where id=p_id;
end; $$;

revoke all on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) from public;
grant execute on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) to authenticated;
