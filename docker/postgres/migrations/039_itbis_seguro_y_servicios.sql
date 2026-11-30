-- Completa el precio libre de servicios en el trigger de detalles y expone una
-- operación segura para recalcular ITBIS sin depender de UPDATE directo por RLS.

create or replace function public.validar_detalle_servicio()
returns trigger language plpgsql set search_path=public as $$
declare v_producto record;
begin
  select tipo,costo_estimado into v_producto from productos where id=new.producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if v_producto.tipo='Servicio' then
    if new.cantidad<>1 then raise exception 'Los servicios deben registrarse una sola vez y no admiten cantidades.'; end if;
    if tg_op='INSERT' or new.costo_unitario_historico is null then
      new.costo_unitario_historico := round(v_producto.costo_estimado,2);
    end if;
    if new.precio_unitario_historico<0 then
      raise exception 'El precio del servicio no es válido.';
    end if;
    new.subtotal_linea := round(new.precio_unitario_historico,2);
  end if;
  return new;
end; $$;

create or replace function public.actualizar_itbis_documento(
  p_tipo text,p_numero text,p_aplica_itbis boolean
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_actualizadas int; v_permitido boolean;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_aplica_itbis is null then raise exception 'La selección de ITBIS no es válida.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  v_permitido:=case when p_tipo='cotizacion'
    then public.tiene_permiso(v_empresa_id,'cotizaciones.crear') or public.tiene_permiso(v_empresa_id,'cotizaciones.editar')
    else public.tiene_permiso(v_empresa_id,'facturas.crear') end;
  if v_empresa_id is null or not coalesce(v_permitido,false) then raise exception 'No autorizado.'; end if;

  if p_tipo='cotizacion' then
    update cotizaciones
       set aplica_itbis=p_aplica_itbis,
           itbis=case when p_aplica_itbis then round(subtotal*0.18,2) else 0 end,
           total=subtotal+case when p_aplica_itbis then round(subtotal*0.18,2) else 0 end
     where numero_cotizacion=p_numero and empresa_id=v_empresa_id;
  else
    update facturas
       set aplica_itbis=p_aplica_itbis,
           itbis=case when p_aplica_itbis then round(subtotal*0.18,2) else 0 end,
           total=subtotal+case when p_aplica_itbis then round(subtotal*0.18,2) else 0 end
     where numero_factura=p_numero and empresa_id=v_empresa_id;
  end if;
  get diagnostics v_actualizadas=row_count;
  if v_actualizadas<>1 then raise exception 'No se pudo actualizar el ITBIS del documento.'; end if;
end; $$;

revoke all on function public.actualizar_itbis_documento(text,text,boolean) from public;
grant execute on function public.actualizar_itbis_documento(text,text,boolean) to authenticated;
