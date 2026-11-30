-- Precios acordados para cotizaciones y facturas internas.
-- El precio debe permanecer entre el costo promedio de la sucursal y la lista.

create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,
  p_numero text,
  p_fecha date,
  p_items jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id bigint;
  v_documento record;
  v_item jsonb;
  v_producto record;
  v_precio numeric(12,2);
  v_costo numeric(12,2);
  v_actualizadas integer;
begin
  if p_tipo not in ('cotizacion','factura') then
    raise exception 'El tipo de documento no es válido.';
  end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then
    raise exception 'Debe agregar al menos un producto.';
  end if;

  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(
    v_empresa_id,
    case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end
  ) then
    raise exception 'No autorizado.';
  end if;

  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento
      from cotizaciones
     where numero_cotizacion=p_numero and empresa_id=v_empresa_id
     for update;
  else
    select id,empresa_id,sucursal_id into v_documento
      from facturas
     where numero_factura=p_numero and empresa_id=v_empresa_id
     for update;
  end if;
  if not found then raise exception 'El documento no existe.'; end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    select p.id,p.nombre,p.tipo,round(p.precio_venta,2) precio_venta
      into v_producto
      from productos p
     where p.id=(v_item->>'producto_id')::bigint and p.empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;

    select case when v_producto.tipo='Servicio' then 0 else coalesce(round(
      sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2
    ),0) end
      into v_costo
      from entradas e
     where e.producto_id=v_producto.id and e.sucursal_id=v_documento.sucursal_id
       and e.fecha<=p_fecha
       and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%';
    v_costo := coalesce(v_costo,0);
    v_precio := round((v_item->>'precio_unitario_historico')::numeric,2);

    if v_precio<0 then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
    if v_precio<v_costo then
      raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00');
    end if;
    if v_precio>v_producto.precio_venta then
      raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00');
    end if;

    if p_tipo='cotizacion' then
      update cotizacion_detalles
         set precio_unitario_historico=v_precio,subtotal_linea=round(cantidad*v_precio,2)
       where cotizacion_id=v_documento.id and producto_id=v_producto.id;
    else
      update factura_detalles
         set precio_unitario_historico=v_precio,subtotal_linea=round(cantidad*v_precio,2)
       where factura_id=v_documento.id and producto_id=v_producto.id;
    end if;
    get diagnostics v_actualizadas = row_count;
    if v_actualizadas<>1 then raise exception 'No se pudo aplicar el precio a una línea del documento.'; end if;
  end loop;

  if p_tipo='cotizacion' then
    update cotizaciones c set subtotal=x.total,total=x.total
      from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total
              from cotizacion_detalles where cotizacion_id=v_documento.id) x
     where c.id=v_documento.id;
  else
    update facturas f set subtotal=x.total,total=x.total
      from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total
              from factura_detalles where factura_id=v_documento.id) x
     where f.id=v_documento.id;
  end if;
end;
$$;

revoke all on function public.aplicar_precios_documento_interno(text,text,date,jsonb) from public;
grant execute on function public.aplicar_precios_documento_interno(text,text,date,jsonb) to authenticated;
