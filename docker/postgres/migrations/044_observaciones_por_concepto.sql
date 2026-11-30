-- Observaciones asociadas a cada concepto, tanto productos como servicios.

create or replace function public.validar_detalle_servicio()
returns trigger language plpgsql set search_path=public as $$
declare v_producto record;
begin
  select nombre,tipo,costo_estimado into v_producto from productos where id=new.producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if new.nombre_historico is null or btrim(new.nombre_historico)='' then
    new.nombre_historico:=v_producto.nombre;
  end if;
  new.descripcion_linea:=nullif(btrim(coalesce(new.descripcion_linea,'')),'');
  if char_length(coalesce(new.descripcion_linea,''))>500 then
    raise exception 'El detalle u observación no puede exceder 500 caracteres.';
  end if;
  if v_producto.tipo='Servicio' then
    if tg_op='INSERT' or new.costo_unitario_historico is null then
      new.costo_unitario_historico:=round(v_producto.costo_estimado,2);
    end if;
    if new.precio_unitario_historico<0 then
      raise exception 'El precio del servicio no es válido.';
    end if;
    new.subtotal_linea:=round(new.cantidad*new.precio_unitario_historico,2);
  end if;
  return new;
end; $$;

create or replace function public.crear_cotizacion_publica(
  p_empresa_id bigint,p_cliente_nombre text,p_cliente_telefono text,p_fecha date,p_observaciones text,p_items jsonb
) returns text language plpgsql security definer set search_path=public as $$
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
  if exists(select 1 from jsonb_array_elements(p_items) it where char_length(coalesce(it->>'descripcion_linea',''))>500) then raise exception 'El detalle u observación no puede exceder 500 caracteres.'; end if;
  if (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it) <>
     (select count(*) from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) x join productos p on p.id=x.id and p.empresa_id=p_empresa_id and p.estado='Activo')
  then raise exception 'Uno o más productos no están disponibles.'; end if;
  if exists(select 1 from (select (it->>'producto_id')::bigint id,sum((it->>'cantidad')::int) cantidad from jsonb_array_elements(p_items) it group by 1) x
    join productos p on p.id=x.id and p.tipo='Producto' where x.cantidad>public.inventario_disponible_venta(v_sucursal_id,x.id))
  then raise exception 'No hay stock disponible suficiente para uno o más productos.'; end if;

  select jsonb_agg(jsonb_build_object(
    'producto_id',(it->>'producto_id')::bigint,
    'cantidad',(it->>'cantidad')::int,
    'precio_unitario_historico',public.precio_sugerido_cotizacion((it->>'producto_id')::bigint,v_sucursal_id,p_fecha,(it->>'cantidad')::int),
    'descripcion_linea',nullif(btrim(coalesce(it->>'descripcion_linea','')),'')
  )) into v_items_precio from jsonb_array_elements(p_items) it;
  insert into clientes(empresa_id,nombre,telefono) values(p_empresa_id,btrim(p_cliente_nombre),btrim(p_cliente_telefono)) returning id into v_cliente_id;
  v_anio:=to_char(p_fecha,'YYYY'); perform pg_advisory_xact_lock(hashtext('cotizacion_numero:'||p_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int),0)+1 into v_next from cotizaciones where empresa_id=p_empresa_id and numero_cotizacion like 'COT-'||v_anio||'-%';
  v_numero:='COT-'||v_anio||'-'||lpad(v_next::text,3,'0');
  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into cotizaciones(empresa_id,sucursal_id,numero_cotizacion,fecha,cliente_id,subtotal,total,observaciones,estado)
    values(p_empresa_id,v_sucursal_id,v_numero,p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),'Pendiente') returning id into v_cot_id;
  insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,descripcion_linea,subtotal_linea)
    select v_cot_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,
      nullif(btrim(coalesce(it->>'descripcion_linea','')),''),round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2)
      from jsonb_array_elements(v_items_precio) it;
  return v_numero;
end; $$;

revoke all on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) from public;
grant execute on function public.crear_cotizacion_publica(bigint,text,text,date,text,jsonb) to anon,authenticated;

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
 if exists(select 1 from jsonb_array_elements(p_items) it where char_length(coalesce(it->>'descripcion_linea',''))>500) then raise exception 'El detalle u observación no puede exceder 500 caracteres.'; end if;
 if exists(select 1 from (select (it->>'producto_id')::bigint id,count(*) c from jsonb_array_elements(p_items) it group by 1 having count(*)>1)x join productos p on p.id=x.id where p.tipo='Producto') then raise exception 'Cada producto físico debe aparecer una sola vez.'; end if;
 v_distintas:=(select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items)it);
 select count(*) into v_propios from(select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items)it)req join productos p on p.id=req.id and p.empresa_id=v_empresa_id and p.estado='Activo';
 if v_propios<>v_distintas then raise exception 'Uno o más productos no están disponibles.'; end if;
 if p_cliente_id is not null and not exists(select 1 from clientes where id=p_cliente_id and empresa_id=v_empresa_id) then raise exception 'El cliente seleccionado no pertenece a esta empresa.'; end if;
 if p_cliente_id is not null and p_cliente_id<>v_cliente_actual and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then raise exception 'No se puede cambiar el cliente de una cotización con anticipos activos.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_cantidad:=(v_item->>'cantidad')::int;
  select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado into v_producto from productos where id=(v_item->>'producto_id')::bigint;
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
 insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,nombre_historico,descripcion_linea,subtotal_linea)
 select p_id,p.id,(it->>'cantidad')::int,round((it->>'precio_unitario_historico')::numeric,2),p.nombre,
   nullif(btrim(coalesce(it->>'descripcion_linea','')),''),
   round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2)
 from jsonb_array_elements(p_items)it join productos p on p.id=(it->>'producto_id')::bigint;
 select coalesce(sum(subtotal_linea),0) into v_subtotal from cotizacion_detalles where cotizacion_id=p_id;
 update cotizaciones set cliente_id=coalesce(p_cliente_id,cliente_id),fecha=p_fecha,observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),subtotal=v_subtotal,total=v_subtotal where id=p_id;
end; $$;

revoke all on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) from public;
grant execute on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) to authenticated;
