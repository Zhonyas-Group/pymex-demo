-- Corrección segura de facturación accidental y conservación del historial.

alter table public.facturas
  add column if not exists motivo_anulacion text,
  add column if not exists anulada_por uuid references auth.users(id) on delete restrict,
  add column if not exists anulada_en timestamptz,
  add column if not exists archivada boolean not null default false,
  add column if not exists archivada_por uuid references auth.users(id) on delete restrict,
  add column if not exists archivada_en timestamptz;

alter table public.cotizaciones
  add column if not exists reabierta_para_correccion_en timestamptz;

create index if not exists idx_facturas_archivada on public.facturas(empresa_id, sucursal_id, archivada, fecha desc);

create or replace function public.cotizaciones_proteger_documento()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_op='DELETE' then
    if old.estado='Aprobada' then raise exception 'Una cotización aprobada no se puede eliminar; primero debe revertirse de forma controlada.'; end if;
    if exists(select 1 from facturas where cotizacion_id=old.id) then raise exception 'Una cotización con factura asociada no se puede eliminar.'; end if;
    return old;
  end if;
  if new.estado is distinct from old.estado and exists(select 1 from facturas where cotizacion_id=old.id) then
    if exists(select 1 from facturas where cotizacion_id=old.id and estado='Emitida')
       or coalesce(new.reabierta_para_correccion_en,old.reabierta_para_correccion_en) is null then
      raise exception 'No se puede cambiar el estado de una cotización que ya tiene factura.';
    end if;
  end if;
  return new;
end; $$;

-- Se ejecuta antes del asignador de número (trg_10_...) y evita también que
-- una ruta futura salte las validaciones del servidor.
create or replace function public.validar_factura_con_saldo()
returns trigger language plpgsql set search_path=public as $$
begin
  if coalesce(new.total,0)<=0 then
    raise exception 'No se puede emitir una factura con total igual o menor que cero.';
  end if;
  if new.cotizacion_id is not null
     and exists(select 1 from facturas f where f.cotizacion_id=new.cotizacion_id and f.estado='Anulada')
     and not exists(select 1 from cotizaciones c where c.id=new.cotizacion_id and c.reabierta_para_correccion_en is not null) then
    raise exception 'Reabre la cotización anulada antes de volver a facturarla.';
  end if;
  return new;
end; $$;
drop trigger if exists trg_01_factura_con_saldo on public.facturas;
create trigger trg_01_factura_con_saldo before insert on public.facturas
for each row execute function public.validar_factura_con_saldo();

create or replace function public.consumir_reapertura_cotizacion()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.cotizacion_id is not null then
    update cotizaciones set reabierta_para_correccion_en=null where id=new.cotizacion_id;
  end if;
  return new;
end; $$;
drop trigger if exists trg_95_consumir_reapertura_cotizacion on public.facturas;
create trigger trg_95_consumir_reapertura_cotizacion after insert on public.facturas
for each row execute function public.consumir_reapertura_cotizacion();

create or replace function public.es_dueno_activo(p_empresa_id bigint)
returns boolean language sql security definer set search_path=public stable as $$
  select exists(select 1 from empresa_miembros m where m.empresa_id=p_empresa_id
    and m.usuario_id=auth.uid() and m.estado='Activo' and m.rol='dueño');
$$;
revoke all on function public.es_dueno_activo(bigint) from public;
grant execute on function public.es_dueno_activo(bigint) to authenticated;

drop function if exists public.anular_factura(bigint);
create function public.anular_factura(p_id bigint,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_items jsonb; v_aplicaciones integer; v_monto_anticipos numeric;
begin
  if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la anulación.'; end if;
  select id,empresa_id,sucursal_id,numero_factura,estado into v_factura from facturas where id=p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id,'facturas.anular') then raise exception 'No autorizado.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado='Anulada' then raise exception 'Esta factura ya está anulada.'; end if;
  perform 1 from productos where id in(select producto_id from factura_detalles where factura_id=p_id) order by id for update;
  select jsonb_agg(jsonb_build_object('producto_id',producto_id,'cantidad',cantidad)) into v_items
    from(select producto_id,sum(cantidad) cantidad from factura_detalles where factura_id=p_id group by producto_id)x;
  select count(*),coalesce(sum(monto),0) into v_aplicaciones,v_monto_anticipos from anticipo_aplicaciones where factura_id=p_id;
  perform public._revertir_venta_productos(v_items,'Entrada compensatoria por anulación de la factura '||coalesce(v_factura.numero_factura,''),current_date);
  update factura_pagos set estado='Anulado',motivo_anulacion='Factura anulada: '||btrim(p_motivo),
    anulado_por=auth.uid(),anulado_en=now() where factura_id=p_id and estado='Activo';
  update facturas set estado='Anulada',motivo_anulacion=btrim(p_motivo),anulada_por=auth.uid(),anulada_en=now() where id=p_id;
  perform public.registrar_auditoria('factura.anular','factura',p_id::text,jsonb_build_object(
    'empresa_id',v_factura.empresa_id,'sucursal_id',v_factura.sucursal_id,'numero',v_factura.numero_factura,
    'motivo',btrim(p_motivo),'anticipos_liberados',v_aplicaciones,'monto_anticipos_liberado',v_monto_anticipos));
end; $$;
revoke all on function public.anular_factura(bigint,text) from public;
grant execute on function public.anular_factura(bigint,text) to authenticated;

create or replace function public.reabrir_cotizacion(p_id bigint,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_cotizacion record;
begin
  if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la reapertura.'; end if;
  select id,empresa_id,sucursal_id,numero_cotizacion,estado into v_cotizacion from cotizaciones where id=p_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.es_dueno_activo(v_cotizacion.empresa_id) then raise exception 'Solo el dueño puede reabrir una cotización facturada.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado<>'Aprobada' then raise exception 'Solo se puede reabrir una cotización aprobada.'; end if;
  if exists(select 1 from facturas where cotizacion_id=p_id and estado='Emitida') then raise exception 'Anula primero todas las facturas emitidas de esta cotización.'; end if;
  if not exists(select 1 from facturas where cotizacion_id=p_id and estado='Anulada') then raise exception 'La cotización no tiene una factura anulada que corregir.'; end if;
  update cotizaciones set estado='Pendiente',reabierta_para_correccion_en=now() where id=p_id;
  perform public.registrar_auditoria('cotizacion.reabrir','cotizacion',p_id::text,jsonb_build_object(
    'empresa_id',v_cotizacion.empresa_id,'sucursal_id',v_cotizacion.sucursal_id,'numero',v_cotizacion.numero_cotizacion,'motivo',btrim(p_motivo)));
end; $$;
revoke all on function public.reabrir_cotizacion(bigint,text) from public;
grant execute on function public.reabrir_cotizacion(bigint,text) to authenticated;

create or replace function public.archivar_factura(p_id bigint,p_archivar boolean,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_accion text;
begin
  if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la operación.'; end if;
  select id,empresa_id,sucursal_id,numero_factura,estado,archivada into v_factura from facturas where id=p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.es_dueno_activo(v_factura.empresa_id) then raise exception 'Solo el dueño puede archivar o restaurar facturas.'; end if;
  if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
  if v_factura.estado<>'Anulada' then raise exception 'Solo se pueden archivar facturas anuladas.'; end if;
  if v_factura.archivada=p_archivar then return; end if;
  update facturas set archivada=p_archivar,archivada_por=case when p_archivar then auth.uid() else null end,
    archivada_en=case when p_archivar then now() else null end where id=p_id;
  v_accion:=case when p_archivar then 'factura.archivar' else 'factura.restaurar' end;
  perform public.registrar_auditoria(v_accion,'factura',p_id::text,jsonb_build_object(
    'empresa_id',v_factura.empresa_id,'sucursal_id',v_factura.sucursal_id,'numero',v_factura.numero_factura,'motivo',btrim(p_motivo)));
end; $$;
revoke all on function public.archivar_factura(bigint,boolean,text) from public;
grant execute on function public.archivar_factura(bigint,boolean,text) to authenticated;

create or replace function public.eliminar_cotizacion_controlada(p_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare v_cotizacion record;
begin
  select id,empresa_id,sucursal_id,numero_cotizacion,estado into v_cotizacion from cotizaciones where id=p_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id,'cotizaciones.eliminar') then raise exception 'No autorizado.'; end if;
  if v_cotizacion.sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
  if v_cotizacion.estado not in('Pendiente','Rechazada') then raise exception 'Solo se pueden eliminar cotizaciones pendientes o rechazadas.'; end if;
  if exists(select 1 from facturas where cotizacion_id=p_id) then raise exception 'No se puede eliminar una cotización con facturas asociadas.'; end if;
  if exists(select 1 from anticipos where cotizacion_id=p_id) then raise exception 'No se puede eliminar una cotización con anticipos asociados.'; end if;
  delete from cotizaciones where id=p_id;
  perform public.registrar_auditoria('cotizacion.eliminar','cotizacion',p_id::text,jsonb_build_object(
    'empresa_id',v_cotizacion.empresa_id,'sucursal_id',v_cotizacion.sucursal_id,'numero',v_cotizacion.numero_cotizacion));
end; $$;
revoke all on function public.eliminar_cotizacion_controlada(bigint) from public;
grant execute on function public.eliminar_cotizacion_controlada(bigint) to authenticated;
