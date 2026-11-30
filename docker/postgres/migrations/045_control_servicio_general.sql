-- Control explícito del servicio general y aislamiento adicional por sucursal.

-- Agrega o restaura el único servicio general oficial de la empresa actual.
-- La operación es idempotente y toma un advisory lock por empresa para que dos
-- solicitudes simultáneas no creen duplicados. El índice parcial introducido en
-- 043 sigue siendo la última defensa de unicidad.
create or replace function public.agregar_o_restaurar_servicio_general()
returns bigint
language plpgsql
security definer
set search_path=public
as $$
declare
  v_empresa_id bigint;
  v_producto_id bigint;
  v_estado text;
begin
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null then raise exception 'No autorizado.'; end if;
  if not public.tiene_permiso(v_empresa_id,'productos.crear')
     and not public.tiene_permiso(v_empresa_id,'productos.editar')
  then raise exception 'No tienes permiso para administrar servicios.'; end if;

  perform pg_advisory_xact_lock(hashtext('servicio_general:'||v_empresa_id::text));

  select id,estado
    into v_producto_id,v_estado
    from productos
   where empresa_id=v_empresa_id
     and es_servicio_general
   order by id
   limit 1
   for update;

  if v_producto_id is not null then
    if v_estado='Activo' then return v_producto_id; end if;
    if not public.tiene_permiso(v_empresa_id,'productos.editar') then
      raise exception 'No tienes permiso para restaurar servicios.';
    end if;
    update productos
       set estado='Activo',
           cantidad_disponible=0,
           stock_minimo=0,
           actualizado_en=now()
     where id=v_producto_id;
    return v_producto_id;
  end if;

  if not public.tiene_permiso(v_empresa_id,'productos.crear') then
    raise exception 'No tienes permiso para crear servicios.';
  end if;

  -- Si ya existe un servicio común con el nombre esperado, se adopta en vez de
  -- insertar otra fila con el mismo propósito.
  select id
    into v_producto_id
    from productos
   where empresa_id=v_empresa_id
     and tipo='Servicio'
     and lower(btrim(nombre))='servicio general'
   order by case when estado='Activo' then 0 else 1 end,id
   limit 1
   for update;

  if v_producto_id is not null then
    update productos
       set es_servicio_general=true,
           estado='Activo',
           cantidad_disponible=0,
           stock_minimo=0,
           actualizado_en=now()
     where id=v_producto_id;
    return v_producto_id;
  end if;

  insert into productos(
    empresa_id,nombre,categoria,precio_venta,costo_estimado,
    cantidad_disponible,stock_minimo,estado,descripcion,tipo,
    es_servicio_general
  ) values (
    v_empresa_id,'Servicio general','Servicios',0,0,
    0,0,'Activo','Servicio flexible para conceptos no recurrentes.','Servicio',
    true
  ) returning id into v_producto_id;

  return v_producto_id;
end;
$$;

revoke all on function public.agregar_o_restaurar_servicio_general() from public,anon;
grant execute on function public.agregar_o_restaurar_servicio_general() to authenticated;

-- Reemplaza la versión de 042 con la misma lógica de líneas repetidas y
-- descripciones, añadiendo la comprobación de sucursal activa.
create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,p_numero text,p_fecha date,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_documento record; v_item jsonb; v_producto record; v_detalle_id bigint;
  v_precio numeric(12,2); v_costo numeric(12,2); v_cantidad int; v_indice int:=0; v_total_detalles int;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Debe agregar al menos un artículo.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null
     or not public.tiene_permiso(v_empresa_id,case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end)
  then raise exception 'No autorizado.'; end if;
  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id for update;
    if not found then raise exception 'El documento no existe.'; end if;
    select count(*) into v_total_detalles from cotizacion_detalles where cotizacion_id=v_documento.id;
  else
    select id,empresa_id,sucursal_id into v_documento from facturas where numero_factura=p_numero and empresa_id=v_empresa_id for update;
    if not found then raise exception 'El documento no existe.'; end if;
    select count(*) into v_total_detalles from factura_detalles where factura_id=v_documento.id;
  end if;
  if v_documento.sucursal_id<>v_sucursal_id then raise exception 'El documento no pertenece a la sucursal activa.'; end if;
  if v_total_detalles<>jsonb_array_length(p_items) then raise exception 'Las líneas del documento no coinciden con los artículos enviados.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_indice:=v_indice+1;
    select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado
      into v_producto from productos where id=(v_item->>'producto_id')::bigint and empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;
    v_cantidad:=(v_item->>'cantidad')::int;
    if v_cantidad<=0 then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
    if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
    else select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0) into v_costo
      from entradas where producto_id=v_producto.id and sucursal_id=v_documento.sucursal_id and fecha<=p_fecha
        and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%'; end if;
    v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
    if v_precio<0 then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
    if v_producto.tipo='Producto' and v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
    if v_producto.tipo='Producto' and v_precio>v_producto.precio_venta then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00'); end if;
    if p_tipo='cotizacion' then
      select id into v_detalle_id from cotizacion_detalles where cotizacion_id=v_documento.id order by id offset (v_indice-1) limit 1;
      if not exists(select 1 from cotizacion_detalles where id=v_detalle_id and producto_id=v_producto.id) then raise exception 'El orden de las líneas del documento no es válido.'; end if;
      update cotizacion_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,
        nombre_historico=v_producto.nombre,descripcion_linea=nullif(btrim(coalesce(v_item->>'descripcion_linea','')),''),subtotal_linea=round(v_cantidad*v_precio,2)
       where id=v_detalle_id;
    else
      select id into v_detalle_id from factura_detalles where factura_id=v_documento.id order by id offset (v_indice-1) limit 1;
      if not exists(select 1 from factura_detalles where id=v_detalle_id and producto_id=v_producto.id) then raise exception 'El orden de las líneas del documento no es válido.'; end if;
      update factura_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,
        nombre_historico=v_producto.nombre,descripcion_linea=nullif(btrim(coalesce(v_item->>'descripcion_linea','')),''),subtotal_linea=round(v_cantidad*v_precio,2)
       where id=v_detalle_id;
    end if;
  end loop;
  if p_tipo='cotizacion' then update cotizaciones set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from cotizacion_detalles where cotizacion_id=v_documento.id)x where id=v_documento.id;
  else update facturas set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from factura_detalles where factura_id=v_documento.id)x where id=v_documento.id; end if;
end; $$;

revoke all on function public.aplicar_precios_documento_interno(text,text,date,jsonb) from public,anon;
grant execute on function public.aplicar_precios_documento_interno(text,text,date,jsonb) to authenticated;
