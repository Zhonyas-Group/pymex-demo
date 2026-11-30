-- Auditoria inmutable de operaciones administrativas sensibles.

create table if not exists public.auditoria (
  id bigint generated always as identity primary key,
  actor_usuario_id uuid not null references auth.users(id) on delete restrict,
  accion text not null,
  objetivo_tipo text not null,
  objetivo_id text,
  detalles jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now()
);

create index if not exists idx_auditoria_creado_en on public.auditoria(creado_en desc);
create index if not exists idx_auditoria_actor on public.auditoria(actor_usuario_id);

alter table public.auditoria enable row level security;

drop policy if exists auditoria_superadmin_lectura on public.auditoria;
create policy auditoria_superadmin_lectura on public.auditoria
  for select to authenticated
  using (public.es_super_administrador());

revoke all on public.auditoria from anon, authenticated;
grant select on public.auditoria to authenticated;

create or replace function public.registrar_auditoria(
  p_accion text,
  p_objetivo_tipo text,
  p_objetivo_id text default null,
  p_detalles jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Sesión requerida.';
  end if;

  insert into public.auditoria(actor_usuario_id, accion, objetivo_tipo, objetivo_id, detalles)
  values (auth.uid(), p_accion, p_objetivo_tipo, p_objetivo_id, coalesce(p_detalles, '{}'::jsonb));
end;
$$;

revoke all on function public.registrar_auditoria(text, text, text, jsonb) from public;
grant execute on function public.registrar_auditoria(text, text, text, jsonb) to authenticated;
