-- Coherencia operativa de la red de sucursales.

-- El flujo HTTP nunca produjo estos estados intermedios. Normalizamos las
-- filas históricas antes de reducir el contrato a los estados reales.
update public.solicitudes_transferencia set estado = 'Aprobada' where estado = 'Preparando';
update public.solicitudes_transferencia set estado = 'Completada' where estado = 'Recibida';
alter table public.solicitudes_transferencia drop constraint if exists solicitudes_transferencia_estado_check;
alter table public.solicitudes_transferencia
  add constraint solicitudes_transferencia_estado_check
  check (estado in ('Solicitada','Aprobada','Aprobada parcialmente','Rechazada','En tránsito','Completada','Cancelada'));

-- Un dueño activo debe poder trabajar en toda sucursal activa, incluso si fue
-- promovido después de que esas sucursales ya existían.
insert into public.miembro_sucursales(miembro_id, sucursal_id, es_predeterminada)
select m.id, s.id, false
from public.empresa_miembros m
join public.sucursales s on s.empresa_id = m.empresa_id and s.estado = 'Activa'
where m.rol = 'dueño' and m.estado = 'Activo'
on conflict do nothing;

create or replace function public.sincronizar_sucursales_dueno()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.rol = 'dueño' and new.estado = 'Activo'
     and (old.rol is distinct from new.rol or old.estado is distinct from new.estado) then
    insert into miembro_sucursales(miembro_id, sucursal_id, es_predeterminada)
    select new.id, s.id, false
      from sucursales s
     where s.empresa_id = new.empresa_id and s.estado = 'Activa'
    on conflict do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_miembro_sincronizar_sucursales_dueno on public.empresa_miembros;
create trigger trg_miembro_sincronizar_sucursales_dueno
after update of rol, estado on public.empresa_miembros
for each row execute function public.sincronizar_sucursales_dueno();

-- Las transferencias dejan de heredar implícitamente productos.ver. Se separa
-- solicitar/cancelar de gestionar el despacho y la recepción.
drop policy if exists transferencias_empresa on public.solicitudes_transferencia;
drop policy if exists transferencias_lectura on public.solicitudes_transferencia;
drop policy if exists transferencias_creacion on public.solicitudes_transferencia;
drop policy if exists transferencias_actualizacion on public.solicitudes_transferencia;
create policy transferencias_lectura on public.solicitudes_transferencia for select to authenticated
  using (public.tiene_permiso(empresa_id, 'transferencias.solicitar')
      or public.tiene_permiso(empresa_id, 'transferencias.gestionar'));
create policy transferencias_creacion on public.solicitudes_transferencia for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'transferencias.solicitar'));
create policy transferencias_actualizacion on public.solicitudes_transferencia for update to authenticated
  using (public.tiene_permiso(empresa_id, 'transferencias.solicitar')
      or public.tiene_permiso(empresa_id, 'transferencias.gestionar'))
  with check (public.tiene_permiso(empresa_id, 'transferencias.solicitar')
      or public.tiene_permiso(empresa_id, 'transferencias.gestionar'));

drop policy if exists transferencia_detalles_empresa on public.solicitud_transferencia_detalles;
drop policy if exists transferencia_detalles_lectura on public.solicitud_transferencia_detalles;
drop policy if exists transferencia_detalles_creacion on public.solicitud_transferencia_detalles;
drop policy if exists transferencia_detalles_actualizacion on public.solicitud_transferencia_detalles;
create policy transferencia_detalles_lectura on public.solicitud_transferencia_detalles for select to authenticated
  using (exists (
    select 1 from solicitudes_transferencia st where st.id = solicitud_id
      and (public.tiene_permiso(st.empresa_id, 'transferencias.solicitar')
        or public.tiene_permiso(st.empresa_id, 'transferencias.gestionar'))
  ));
create policy transferencia_detalles_creacion on public.solicitud_transferencia_detalles for insert to authenticated
  with check (exists (
    select 1 from solicitudes_transferencia st where st.id = solicitud_id
      and public.tiene_permiso(st.empresa_id, 'transferencias.solicitar')
  ));
create policy transferencia_detalles_actualizacion on public.solicitud_transferencia_detalles for update to authenticated
  using (exists (
    select 1 from solicitudes_transferencia st where st.id = solicitud_id
      and public.tiene_permiso(st.empresa_id, 'transferencias.gestionar')
  ))
  with check (exists (
    select 1 from solicitudes_transferencia st where st.id = solicitud_id
      and public.tiene_permiso(st.empresa_id, 'transferencias.gestionar')
  ));
