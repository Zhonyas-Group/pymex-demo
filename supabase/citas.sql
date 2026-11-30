-- ============================================================================
-- Agenda / Citas para servicios
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_rls.sql (usa tiene_permiso()/asignar_empresa_id()
-- de ahí) y tipos_producto.sql (una cita normalmente referencia un producto
-- tipo 'Servicio', aunque no es obligatorio). Es IDEMPOTENTE.
--
-- Una cita es solo un registro de agenda: NO genera venta, NO descuenta stock,
-- NO tiene numeración tipo numero_cotizacion/numero_factura. Por eso se modela
-- como tabla tenant-owned de CRUD directo vía RLS — igual que clientes/
-- proveedores — en vez de RPCs SECURITY DEFINER como cotizaciones/facturas
-- (que sí necesitan ese blindaje porque calculan precio/stock server-side). El
-- cambio de estado (Pendiente/Confirmada/Completada/Cancelada) es un UPDATE
-- normal gateado por 'citas.editar', no un RPC tipo cambiar_estado_cotizacion.
--
-- Explícitamente FUERA de alcance en esta primera versión: prevención de
-- doble-reserva de horario (no hay concepto de "empleado/recurso" en el
-- modelo de datos todavía) — dos citas pueden solaparse sin que la base lo
-- impida. Puede agregarse después con un exclusion constraint si hace falta.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Esquema.
-- ----------------------------------------------------------------------------
create table if not exists citas (
  id             bigint generated always as identity primary key,
  empresa_id     bigint not null references empresas(id) on delete cascade,
  cliente_id     bigint references clientes(id) on delete set null,
  producto_id    bigint references productos(id) on delete set null,
  titulo         text not null,
  fecha          date not null,
  hora_inicio    time not null,
  hora_fin       time not null,
  estado         text not null default 'Pendiente'
                   check (estado in ('Pendiente', 'Confirmada', 'Completada', 'Cancelada')),
  observaciones  text,
  creado_en      timestamptz not null default now(),
  constraint citas_horario_valido check (hora_fin > hora_inicio)
);
create index if not exists idx_citas_empresa_fecha on citas(empresa_id, fecha);

alter table citas enable row level security;


-- ----------------------------------------------------------------------------
-- 2) empresa_id: reutiliza la función genérica ya existente
--    (public.asignar_empresa_id(), multiempresa_triggers.sql) — mismo
--    mecanismo que clientes/proveedores, no hace falta una función nueva.
-- ----------------------------------------------------------------------------
drop trigger if exists trg_00_citas_asignar_empresa on citas;
create trigger trg_00_citas_asignar_empresa
  before insert on citas
  for each row execute function public.asignar_empresa_id();


-- ----------------------------------------------------------------------------
-- 3) Pertenencia tenant de cliente_id/producto_id: al ser un INSERT/UPDATE
--    directo (no un RPC que ya valida el payload), esta tabla necesita su
--    propio guard — mismo principio de aislamiento que ya aplican los RPCs
--    (verificar que cualquier id ajeno recibido pertenezca a la MISMA
--    empresa antes de usarlo). trg_10 corre después de trg_00 (empresa_id ya
--    asignado) por convención de nombre.
-- ----------------------------------------------------------------------------
create or replace function public.citas_validar_pertenencia()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.cliente_id is not null and not exists (
    select 1 from clientes where id = new.cliente_id and empresa_id = new.empresa_id
  ) then
    raise exception 'El cliente indicado no pertenece a esta empresa.';
  end if;
  if new.producto_id is not null and not exists (
    select 1 from productos where id = new.producto_id and empresa_id = new.empresa_id
  ) then
    raise exception 'El servicio indicado no pertenece a esta empresa.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_10_citas_validar_pertenencia on citas;
create trigger trg_10_citas_validar_pertenencia
  before insert or update on citas
  for each row execute function public.citas_validar_pertenencia();


-- ----------------------------------------------------------------------------
-- 4) RLS — mismo patrón de 4 políticas que clientes en multiempresa_rls.sql.
-- ----------------------------------------------------------------------------
drop policy if exists "citas_select" on citas;
create policy "citas_select" on citas for select to authenticated
  using (public.tiene_permiso(empresa_id, 'citas.ver'));

drop policy if exists "citas_insert" on citas;
create policy "citas_insert" on citas for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'citas.crear'));

drop policy if exists "citas_update" on citas;
create policy "citas_update" on citas for update to authenticated
  using (public.tiene_permiso(empresa_id, 'citas.ver'))
  with check (public.tiene_permiso(empresa_id, 'citas.editar'));

drop policy if exists "citas_delete" on citas;
create policy "citas_delete" on citas for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'citas.eliminar'));


-- ----------------------------------------------------------------------------
-- 5) Slug reservado: 'citas' no puede coincidir con el slug de una empresa
--    (redefine el constraint de vitrina_publica.sql en vez de editarlo en el
--    sitio, mismo mecanismo que usa tipos_producto.sql). Mantener sincronizado
--    con src/utils/rutasReservadas.ts.
-- ----------------------------------------------------------------------------
alter table empresas drop constraint if exists empresas_slug_no_reservado;
alter table empresas add constraint empresas_slug_no_reservado
  check (slug <> all(array[
    'admin','dashboard','inventario','catalogo','entradas','salidas',
    'cotizaciones','facturas','caja','clientes','proveedores','reportes',
    'miembros','empresa','super','citas','sucursales'
  ]));
