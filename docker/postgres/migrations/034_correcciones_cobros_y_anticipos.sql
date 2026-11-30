-- Cierra reglas de ciclo de vida, auditoría y permisos de cobros y anticipos.

-- La firma antigua omitía referencia, descripción del método y validaciones nuevas.
revoke all on function public.registrar_pago_factura(bigint,numeric,text,date,text) from public, authenticated;

alter table public.factura_pagos
  add constraint factura_pagos_metodo_detalle_chk check (
    (metodo_pago not in ('Transferencia','Tarjeta') or nullif(btrim(referencia),'') is not null)
    and (metodo_pago <> 'Otro' or nullif(btrim(descripcion_metodo),'') is not null)
  ) not valid;

alter table public.anticipos
  add constraint anticipos_metodo_detalle_chk check (
    (metodo_pago not in ('Transferencia','Tarjeta') or nullif(btrim(referencia),'') is not null)
    and (metodo_pago <> 'Otro' or nullif(btrim(descripcion_metodo),'') is not null)
  ) not valid;

drop policy if exists anticipos_insertar on public.anticipos;
drop policy if exists anticipos_actualizar on public.anticipos;
drop policy if exists anticipo_aplicaciones_insertar on public.anticipo_aplicaciones;
drop policy if exists anticipo_aplicaciones_actualizar on public.anticipo_aplicaciones;
revoke insert, update, delete on public.anticipos from authenticated;
revoke insert, update, delete on public.anticipo_aplicaciones from authenticated;

create or replace function public.registrar_anticipo(
  p_cotizacion_id bigint,
  p_cita_id bigint,
  p_fecha date,
  p_monto numeric,
  p_metodo_pago text,
  p_referencia text default null,
  p_descripcion_metodo text default null,
  p_observaciones text default null
) returns bigint
language plpgsql security definer set search_path=public as $$
declare
  v_empresa_id bigint; v_sucursal_id bigint; v_cliente_id bigint; v_total numeric(12,2);
  v_estado text; v_metodo text; v_anticipado numeric(12,2); v_anio text; v_next int;
  v_numero text; v_id bigint;
begin
  v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
  if v_empresa_id is null or v_sucursal_id is null then raise exception 'No hay una empresa y sucursal activas.'; end if;
  if not public.tiene_permiso(v_empresa_id,'anticipos.registrar') then raise exception 'No autorizado.'; end if;
  if num_nonnulls(p_cotizacion_id,p_cita_id)<>1 then raise exception 'Selecciona una cotización o cita para el anticipo.'; end if;
  if p_fecha is null or p_fecha>current_date then raise exception 'La fecha del anticipo no puede ser futura.'; end if;
  if p_monto is null or round(p_monto,2)<=0 then raise exception 'El monto debe ser mayor que cero.'; end if;
  v_metodo:=coalesce(nullif(btrim(p_metodo_pago),''),'Efectivo');
  if v_metodo not in('Efectivo','Transferencia','Tarjeta','Otro') then raise exception 'El método de pago no es válido.'; end if;
  if v_metodo in('Transferencia','Tarjeta') and nullif(btrim(p_referencia),'') is null then raise exception 'La referencia del anticipo es obligatoria.'; end if;
  if v_metodo='Otro' and nullif(btrim(p_descripcion_metodo),'') is null then raise exception 'Describe el método de pago utilizado.'; end if;

  if p_cotizacion_id is not null then
    select cliente_id,empresa_id,sucursal_id,total,estado into v_cliente_id,v_empresa_id,v_sucursal_id,v_total,v_estado
      from cotizaciones where id=p_cotizacion_id for update;
    if not found or v_cliente_id is null or v_empresa_id<>public.mi_empresa_id() or v_sucursal_id<>public.mi_sucursal_id() then
      raise exception 'La cotización no pertenece a la empresa y sucursal activas o no tiene cliente.';
    end if;
    if v_estado='Rechazada' then raise exception 'No se pueden registrar anticipos en una cotización rechazada.'; end if;
    if exists(select 1 from facturas where cotizacion_id=p_cotizacion_id and estado='Emitida') then
      raise exception 'La cotización ya fue facturada y no admite nuevos anticipos.';
    end if;
    select coalesce(sum(monto),0) into v_anticipado from anticipos
      where cotizacion_id=p_cotizacion_id and estado='Activo';
    if v_anticipado+round(p_monto,2)>v_total then
      raise exception 'El anticipo excede el monto pendiente de la cotización.';
    end if;
  else
    select cliente_id,empresa_id,sucursal_id into v_cliente_id,v_empresa_id,v_sucursal_id
      from citas where id=p_cita_id for update;
    if not found or v_cliente_id is null or v_empresa_id<>public.mi_empresa_id() or v_sucursal_id<>public.mi_sucursal_id() then
      raise exception 'La cita no pertenece a la empresa y sucursal activas o no tiene cliente.';
    end if;
  end if;

  v_anio:=to_char(p_fecha,'YYYY');
  perform pg_advisory_xact_lock(hashtext('anticipo:'||v_empresa_id::text||':'||v_anio));
  select coalesce(max((substring(numero_recibo from '(\d+)$'))::int),0)+1 into v_next
    from anticipos where empresa_id=v_empresa_id and numero_recibo like 'ANT-'||v_anio||'-%';
  v_numero:='ANT-'||v_anio||'-'||lpad(v_next::text,4,'0');
  insert into anticipos(empresa_id,sucursal_id,cliente_id,cotizacion_id,cita_id,numero_recibo,fecha,monto,metodo_pago,referencia,descripcion_metodo,observaciones,registrado_por)
  values(v_empresa_id,v_sucursal_id,v_cliente_id,p_cotizacion_id,p_cita_id,v_numero,p_fecha,round(p_monto,2),v_metodo,
    nullif(btrim(p_referencia),''),nullif(btrim(p_descripcion_metodo),''),nullif(btrim(p_observaciones),''),auth.uid())
  returning id into v_id;
  return v_id;
end; $$;

create or replace function public.anular_anticipo(p_anticipo_id bigint,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_anticipo record;
begin
  select id,empresa_id,sucursal_id,estado into v_anticipo from anticipos where id=p_anticipo_id for update;
  if not found then raise exception 'El anticipo no existe.'; end if;
  if v_anticipo.empresa_id<>public.mi_empresa_id() or v_anticipo.sucursal_id<>public.mi_sucursal_id()
     or not public.tiene_permiso(v_anticipo.empresa_id,'anticipos.anular') then raise exception 'No autorizado.'; end if;
  if v_anticipo.estado<>'Activo' then raise exception 'El anticipo ya fue anulado.'; end if;
  if exists(select 1 from anticipo_aplicaciones where anticipo_id=p_anticipo_id) then
    raise exception 'No se puede anular un anticipo que está aplicado a una factura.';
  end if;
  if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la anulación.'; end if;
  update anticipos set estado='Anulado',motivo_anulacion=btrim(p_motivo),anulado_por=auth.uid(),anulado_en=now()
    where id=p_anticipo_id;
end; $$;

create or replace function public.aplicar_anticipo_factura(p_anticipo_id bigint,p_factura_id bigint,p_monto numeric default null)
returns bigint language plpgsql security definer set search_path=public as $$
declare v_anticipo record; v_factura record; v_disponible numeric(12,2); v_saldo numeric(12,2); v_monto numeric(12,2); v_id bigint;
begin
  select * into v_anticipo from anticipos where id=p_anticipo_id for update;
  if not found or v_anticipo.estado<>'Activo' then raise exception 'El anticipo no está disponible.'; end if;
  if v_anticipo.empresa_id<>public.mi_empresa_id() or v_anticipo.sucursal_id<>public.mi_sucursal_id()
     or not public.tiene_permiso(v_anticipo.empresa_id,'anticipos.aplicar') then raise exception 'No autorizado.'; end if;
  select * into v_factura from facturas where id=p_factura_id for update;
  if not found or v_factura.estado<>'Emitida' or v_factura.empresa_id<>v_anticipo.empresa_id
     or v_factura.sucursal_id<>v_anticipo.sucursal_id or v_factura.cliente_id<>v_anticipo.cliente_id then
    raise exception 'La factura no corresponde al cliente, empresa y sucursal del anticipo.';
  end if;
  select greatest(v_anticipo.monto-coalesce(sum(monto),0),0) into v_disponible
    from anticipo_aplicaciones where anticipo_id=v_anticipo.id;
  select greatest(coalesce(saldo,v_factura.total),0) into v_saldo
    from public.saldo_pagos_por_factura() where factura_id=v_factura.id;
  v_monto:=round(least(coalesce(p_monto,v_disponible),v_disponible,v_saldo),2);
  if v_monto<=0 then raise exception 'El anticipo o la factura ya no tienen saldo disponible.'; end if;
  insert into anticipo_aplicaciones(anticipo_id,factura_id,monto,aplicado_por)
    values(v_anticipo.id,v_factura.id,v_monto,auth.uid())
    on conflict(anticipo_id,factura_id) do update set monto=anticipo_aplicaciones.monto+excluded.monto
    returning id into v_id;
  return v_id;
end; $$;

revoke all on function public.registrar_anticipo(bigint,bigint,date,numeric,text,text,text,text) from public;
grant execute on function public.registrar_anticipo(bigint,bigint,date,numeric,text,text,text,text) to authenticated;
revoke all on function public.anular_anticipo(bigint,text) from public;
grant execute on function public.anular_anticipo(bigint,text) to authenticated;
revoke all on function public.aplicar_anticipo_factura(bigint,bigint,numeric) from public;
grant execute on function public.aplicar_anticipo_factura(bigint,bigint,numeric) to authenticated;

create or replace function public.cambiar_estado_cotizacion(p_id bigint,p_nuevo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_cotizacion record;
begin
  if p_nuevo not in('Pendiente','Aprobada','Rechazada') then raise exception 'Estado inválido.'; end if;
  select id,empresa_id,sucursal_id,estado into v_cotizacion from cotizaciones where id=p_id for update;
  if not found then raise exception 'Cotización no encontrada.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id,'cotizaciones.cambiar_estado') then raise exception 'No autorizado.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado=p_nuevo then return; end if;
  if p_nuevo='Rechazada' and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then
    raise exception 'Anula los anticipos activos antes de rechazar la cotización.';
  end if;
  update cotizaciones set estado=p_nuevo where id=p_id;
end; $$;
revoke all on function public.cambiar_estado_cotizacion(bigint,text) from public;
grant execute on function public.cambiar_estado_cotizacion(bigint,text) to authenticated;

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
    from(select producto_id,sum(cantidad) cantidad from factura_detalles where factura_id=p_id group by producto_id)x;
  perform public._revertir_venta_productos(v_items,'Entrada compensatoria por anulación de la factura '||coalesce(v_factura.numero_factura,''),current_date);
  update factura_pagos set estado='Anulado',motivo_anulacion='Factura anulada: '||coalesce(v_factura.numero_factura,''),
    anulado_por=auth.uid(),anulado_en=now() where factura_id=p_id and estado='Activo';
  update facturas set estado='Anulada' where id=p_id;
end; $$;
revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;
