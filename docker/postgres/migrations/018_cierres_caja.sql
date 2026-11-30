-- Apertura, movimientos manuales y cierre diario de caja por sucursal.

create table if not exists public.cierres_caja (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  sucursal_id bigint not null references public.sucursales(id) on delete restrict,
  fecha date not null,
  estado text not null default 'Abierta' check (estado in ('Abierta','Cerrada')),
  saldo_inicial_esperado numeric(14,2) not null default 0 check (saldo_inicial_esperado >= 0),
  saldo_inicial_contado numeric(14,2) not null check (saldo_inicial_contado >= 0),
  diferencia_apertura numeric(14,2) not null default 0,
  efectivo_esperado_cierre numeric(14,2),
  efectivo_contado_cierre numeric(14,2) check (efectivo_contado_cierre is null or efectivo_contado_cierre >= 0),
  diferencia_cierre numeric(14,2),
  retiro_cierre numeric(14,2) not null default 0 check (retiro_cierre >= 0),
  saldo_final numeric(14,2) check (saldo_final is null or saldo_final >= 0),
  observaciones_apertura text,
  observaciones_cierre text,
  abierto_por uuid not null references auth.users(id) on delete restrict,
  cerrado_por uuid references auth.users(id) on delete restrict,
  corregido_por uuid references auth.users(id) on delete restrict,
  motivo_ultima_correccion text,
  abierto_en timestamptz not null default now(),
  cerrado_en timestamptz,
  corregido_en timestamptz,
  actualizado_en timestamptz not null default now(),
  unique (sucursal_id, fecha),
  check (retiro_cierre <= coalesce(efectivo_contado_cierre, retiro_cierre)),
  check (
    (estado='Abierta' and efectivo_esperado_cierre is null and efectivo_contado_cierre is null and diferencia_cierre is null and saldo_final is null and cerrado_por is null and cerrado_en is null)
    or
    (estado='Cerrada' and efectivo_esperado_cierre is not null and efectivo_contado_cierre is not null and diferencia_cierre is not null and saldo_final is not null and cerrado_por is not null and cerrado_en is not null)
  )
);

create table if not exists public.movimientos_caja (
  id bigint generated always as identity primary key,
  cierre_caja_id bigint not null references public.cierres_caja(id) on delete restrict,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  sucursal_id bigint not null references public.sucursales(id) on delete restrict,
  tipo text not null check (tipo in ('Aporte','Retiro')),
  monto numeric(14,2) not null check (monto > 0),
  concepto text not null check (char_length(btrim(concepto)) between 3 and 160),
  registrado_por uuid not null references auth.users(id) on delete restrict,
  creado_en timestamptz not null default now()
);

create index if not exists idx_cierres_caja_sucursal_fecha
  on public.cierres_caja(sucursal_id, fecha desc);
create index if not exists idx_movimientos_caja_cierre
  on public.movimientos_caja(cierre_caja_id, creado_en, id);

create or replace function public.cierre_caja_asignar_contexto()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.empresa_id := public.mi_empresa_id();
  new.sucursal_id := public.mi_sucursal_id();
  new.abierto_por := auth.uid();
  new.diferencia_apertura := round(new.saldo_inicial_contado-new.saldo_inicial_esperado,2);
  new.observaciones_apertura := nullif(btrim(new.observaciones_apertura),'');
  if new.empresa_id is null or new.sucursal_id is null or new.abierto_por is null then
    raise exception 'No hay una empresa y sucursal activas.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_00_cierre_caja_contexto on public.cierres_caja;
create trigger trg_00_cierre_caja_contexto
  before insert on public.cierres_caja
  for each row execute function public.cierre_caja_asignar_contexto();

create or replace function public.movimiento_caja_asignar_contexto()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_cierre record;
begin
  select empresa_id,sucursal_id,estado into v_cierre
  from public.cierres_caja where id=new.cierre_caja_id;
  if not found or v_cierre.estado<>'Abierta' then
    raise exception 'La caja no existe o ya está cerrada.';
  end if;
  if v_cierre.empresa_id<>public.mi_empresa_id() or v_cierre.sucursal_id<>public.mi_sucursal_id() then
    raise exception 'La caja no pertenece a la sucursal activa.';
  end if;
  new.empresa_id := v_cierre.empresa_id;
  new.sucursal_id := v_cierre.sucursal_id;
  new.registrado_por := auth.uid();
  new.concepto := btrim(new.concepto);
  return new;
end;
$$;

drop trigger if exists trg_00_movimiento_caja_contexto on public.movimientos_caja;
create trigger trg_00_movimiento_caja_contexto
  before insert on public.movimientos_caja
  for each row execute function public.movimiento_caja_asignar_contexto();

alter table public.cierres_caja enable row level security;
alter table public.movimientos_caja enable row level security;

drop policy if exists cierres_caja_select on public.cierres_caja;
create policy cierres_caja_select on public.cierres_caja for select to authenticated
  using (
    public.tiene_permiso(empresa_id,'caja.ver')
    or public.tiene_permiso(empresa_id,'caja.abrir')
    or public.tiene_permiso(empresa_id,'caja.cerrar')
    or public.tiene_permiso(empresa_id,'caja.movimientos')
  );
drop policy if exists cierres_caja_insert on public.cierres_caja;
create policy cierres_caja_insert on public.cierres_caja for insert to authenticated
  with check (public.tiene_permiso(empresa_id,'caja.abrir'));
drop policy if exists cierres_caja_update on public.cierres_caja;
create policy cierres_caja_update on public.cierres_caja for update to authenticated
  using (public.tiene_permiso(empresa_id,'caja.cerrar'))
  with check (public.tiene_permiso(empresa_id,'caja.cerrar'));

drop policy if exists movimientos_caja_select on public.movimientos_caja;
create policy movimientos_caja_select on public.movimientos_caja for select to authenticated
  using (
    public.tiene_permiso(empresa_id,'caja.ver')
    or public.tiene_permiso(empresa_id,'caja.abrir')
    or public.tiene_permiso(empresa_id,'caja.cerrar')
    or public.tiene_permiso(empresa_id,'caja.movimientos')
  );
drop policy if exists movimientos_caja_insert on public.movimientos_caja;
create policy movimientos_caja_insert on public.movimientos_caja for insert to authenticated
  with check (public.tiene_permiso(empresa_id,'caja.movimientos'));

grant select,insert,update on public.cierres_caja to authenticated;
grant select,insert on public.movimientos_caja to authenticated;
grant usage,select on sequence public.cierres_caja_id_seq to authenticated;
grant usage,select on sequence public.movimientos_caja_id_seq to authenticated;
