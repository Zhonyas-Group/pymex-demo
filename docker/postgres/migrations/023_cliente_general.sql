-- Consolida los registros duplicados de "Cliente sin especificar" (uno por empresa)
-- y modifica crear_factura_pos para reutilizar ese único registro en vez de crear
-- uno nuevo por cada venta anónima.

-- 1. Consolidar duplicados existentes: conservar el de menor ID por empresa y
--    reasignar las referencias de facturas/cotizaciones/citas al registro conservado.
do $$
declare
  v_rec record;
  v_keeper_id bigint;
  v_dup_ids bigint[];
begin
  for v_rec in (
    select empresa_id
    from clientes
    where nombre = 'Cliente sin especificar'
    group by empresa_id
    having count(*) > 1
  ) loop
    select min(id) into v_keeper_id
    from clientes
    where empresa_id = v_rec.empresa_id and nombre = 'Cliente sin especificar';

    select array_agg(id) into v_dup_ids
    from clientes
    where empresa_id = v_rec.empresa_id
      and nombre = 'Cliente sin especificar'
      and id <> v_keeper_id;

    update facturas    set cliente_id = v_keeper_id where cliente_id = any(v_dup_ids);
    update cotizaciones set cliente_id = v_keeper_id where cliente_id = any(v_dup_ids);
    update citas        set cliente_id = v_keeper_id where cliente_id = any(v_dup_ids);
    delete from clientes where id = any(v_dup_ids);
  end loop;
end;
$$;

-- 2. Reemplazar crear_factura_pos: cuando no hay nombre, reutilizar el
--    "Cliente sin especificar" existente de la empresa en vez de crear uno nuevo.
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

  if p_cliente_nombre is null or btrim(p_cliente_nombre)='' then
    -- Reutilizar el único "Cliente sin especificar" de la empresa; crear solo si aún no existe.
    select id into v_cliente_id from clientes
    where empresa_id=v_empresa_id and nombre='Cliente sin especificar' limit 1;
    if v_cliente_id is null then
      insert into clientes(nombre,telefono) values('Cliente sin especificar','N/D') returning id into v_cliente_id;
    end if;
  else
    insert into clientes(nombre,telefono)
    values(btrim(p_cliente_nombre),coalesce(nullif(btrim(coalesce(p_cliente_telefono,'')),''),'N/D'))
    returning id into v_cliente_id;
  end if;

  select coalesce(sum((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric),0) into v_subtotal from jsonb_array_elements(v_items_precio) it;
  insert into facturas(fecha,cliente_id,subtotal,total,observaciones,sucursal_id) values(p_fecha,v_cliente_id,v_subtotal,v_subtotal,nullif(btrim(coalesce(p_observaciones,'')),''),v_sucursal_id) returning id,numero_factura into v_factura_id,v_numero;
  insert into factura_detalles(factura_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
    select v_factura_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,(it->>'precio_unitario_historico')::numeric,round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(v_items_precio) it;
  perform public.aplicar_precios_documento_interno('factura',v_numero,p_fecha,v_items_precio);
  perform public._registrar_venta_productos((select jsonb_agg(jsonb_build_object('producto_id',(it->>'producto_id')::bigint,'cantidad',(it->>'cantidad')::int)) from jsonb_array_elements(v_items_precio) it),'Venta directa — factura '||v_numero);
  return v_numero;
end;
$$;

-- 3. Proteger al "Cliente sin especificar" de ser eliminado cuando se asigna
--    un cliente real a una factura que antes era anónima.
create or replace function public.usar_cliente_existente_factura(p_numero text, p_cliente_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare
  v_factura record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
begin
  select id, empresa_id, cliente_id into v_factura
  from facturas where numero_factura = p_numero for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;

  select empresa_id into v_cliente_empresa from clientes where id = p_cliente_id;
  if not found or v_cliente_empresa <> v_factura.empresa_id then
    raise exception 'El cliente seleccionado no pertenece a esta empresa.';
  end if;

  v_cliente_temporal := v_factura.cliente_id;
  update facturas set cliente_id = p_cliente_id where id = v_factura.id;

  -- Nunca eliminar el "Cliente sin especificar" compartido; solo borrar clientes
  -- temporales que quedaron huérfanos al reemplazarlos por un cliente registrado.
  if v_cliente_temporal <> p_cliente_id
     and not exists (select 1 from clientes where id=v_cliente_temporal and nombre='Cliente sin especificar')
     and not exists (select 1 from cotizaciones where cliente_id=v_cliente_temporal)
     and not exists (select 1 from facturas where cliente_id=v_cliente_temporal)
     and not exists (select 1 from citas where cliente_id=v_cliente_temporal)
  then
    delete from clientes where id = v_cliente_temporal;
  end if;
end;
$$;

revoke all on function public.usar_cliente_existente_factura(text,bigint) from public;
grant execute on function public.usar_cliente_existente_factura(text,bigint) to authenticated;
