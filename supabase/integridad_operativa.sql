-- ============================================================================
-- Integridad operativa: membresías y dueños
-- ----------------------------------------------------------------------------
-- Migración incremental para bases existentes. En instalaciones nuevas,
-- multiempresa_rls.sql ya contiene esta misma versión de la función; ejecutar
-- este archivo al final es deliberadamente idempotente.
-- ============================================================================

create or replace function public.empresa_miembros_bloquear_escalada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('empresa_dueno:' || old.empresa_id::text));

  if not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
     and old.usuario_id = auth.uid()
  then
    raise exception 'Un empleado no puede modificar su propia membresía.';
  end if;

  if not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
     and old.rol = 'dueño'
  then
    raise exception 'Solo un dueño puede modificar la membresía de otro dueño.';
  end if;

  if (new.rol is distinct from old.rol or new.empresa_id is distinct from old.empresa_id)
     and not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
  then
    raise exception 'Solo el dueño de la empresa puede cambiar el rol o reasignar la empresa de un miembro.';
  end if;

  if old.rol = 'dueño' and old.estado = 'Activo'
     and (new.rol <> 'dueño' or new.estado <> 'Activo' or new.empresa_id <> old.empresa_id)
     and not exists (
       select 1 from empresa_miembros m
       where m.empresa_id = old.empresa_id and m.id <> old.id
         and m.rol = 'dueño' and m.estado = 'Activo'
     )
  then
    raise exception 'La empresa debe conservar al menos un dueño activo.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_00_empresa_miembros_bloquear_escalada on empresa_miembros;
create trigger trg_00_empresa_miembros_bloquear_escalada
  before update on empresa_miembros
  for each row execute function public.empresa_miembros_bloquear_escalada();
