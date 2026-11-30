-- Impide registrar cobros antes de la fecha de emisión de la factura.
create or replace function public.registrar_pago_factura(
  p_factura_id bigint,
  p_monto numeric,
  p_metodo_pago text,
  p_fecha date,
  p_observaciones text,
  p_referencia text default null,
  p_descripcion_metodo text default null
) returns bigint
language plpgsql security definer set search_path=public as $$
declare
  v_factura record;
  v_pagado numeric;
  v_id bigint;
  v_metodo text;
begin
  select id, empresa_id, sucursal_id, total, estado, fecha
    into v_factura
    from facturas
   where id=p_factura_id
   for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.registrar_pago') then raise exception 'No autorizado.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado<>'Emitida' then raise exception 'Solo se pueden registrar pagos sobre facturas Emitidas.'; end if;
  if p_monto is null or p_monto<=0 then raise exception 'El monto debe ser mayor que cero.'; end if;
  if p_fecha is null or p_fecha>current_date then raise exception 'La fecha del pago no puede ser futura.'; end if;
  if p_fecha<v_factura.fecha then raise exception 'La fecha del pago no puede ser anterior a la factura.'; end if;
  v_metodo:=coalesce(nullif(btrim(p_metodo_pago),''),'Efectivo');
  if v_metodo not in('Efectivo','Transferencia','Tarjeta','Otro') then raise exception 'El método de pago no es válido.'; end if;
  if v_metodo in('Transferencia','Tarjeta') and coalesce(btrim(p_referencia),'')='' then raise exception 'La referencia del pago es obligatoria.'; end if;
  if v_metodo='Otro' and coalesce(btrim(p_descripcion_metodo),'')='' then raise exception 'Describe el método de pago utilizado.'; end if;
  select coalesce(pagado,0) into v_pagado from public.saldo_pagos_por_factura() where factura_id=p_factura_id;
  if v_pagado+p_monto>v_factura.total then raise exception 'El monto excede el saldo pendiente de la factura.'; end if;
  insert into factura_pagos(factura_id,fecha,monto,metodo_pago,referencia,descripcion_metodo,observaciones)
  values(p_factura_id,p_fecha,round(p_monto,2),v_metodo,nullif(btrim(p_referencia),''),nullif(btrim(p_descripcion_metodo),''),nullif(btrim(p_observaciones),''))
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.registrar_pago_factura(bigint,numeric,text,date,text,text,text) from public;
grant execute on function public.registrar_pago_factura(bigint,numeric,text,date,text,text,text) to authenticated;
