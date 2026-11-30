-- Sucursales, inventario independiente y solicitudes de transferencia.
-- La columna productos.cantidad_disponible se conserva como total consolidado
-- por compatibilidad; inventario_sucursal es la fuente por local.

create table if not exists public.sucursales (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  nombre text not null,
  codigo text not null,
  direccion text,
  telefono text,
  estado text not null default 'Activa' check (estado in ('Activa','Inactiva')),
  es_principal boolean not null default false,
  creado_en timestamptz not null default now(),
  unique (empresa_id, codigo)
);
create unique index if not exists idx_sucursal_principal_empresa
  on public.sucursales(empresa_id) where es_principal;
create index if not exists idx_sucursales_empresa on public.sucursales(empresa_id);

insert into public.sucursales (empresa_id, nombre, codigo, es_principal)
select e.id, 'Sucursal Principal', 'PRINCIPAL', true
from public.empresas e
where not exists (select 1 from public.sucursales s where s.empresa_id = e.id);

create table if not exists public.miembro_sucursales (
  miembro_id bigint not null references public.empresa_miembros(id) on delete cascade,
  sucursal_id bigint not null references public.sucursales(id) on delete cascade,
  es_predeterminada boolean not null default false,
  creado_en timestamptz not null default now(),
  primary key (miembro_id, sucursal_id)
);
create unique index if not exists idx_miembro_sucursal_predeterminada
  on public.miembro_sucursales(miembro_id) where es_predeterminada;

insert into public.miembro_sucursales (miembro_id, sucursal_id, es_predeterminada)
select m.id, s.id, true
from public.empresa_miembros m
join public.sucursales s on s.empresa_id = m.empresa_id and s.es_principal
on conflict (miembro_id, sucursal_id) do nothing;

create table if not exists public.inventario_sucursal (
  sucursal_id bigint not null references public.sucursales(id) on delete cascade,
  producto_id bigint not null references public.productos(id) on delete cascade,
  cantidad integer not null default 0 check (cantidad >= 0),
  stock_minimo integer not null default 0 check (stock_minimo >= 0),
  estado text not null default 'Activo' check (estado in ('Activo','Inactivo')),
  actualizado_en timestamptz not null default now(),
  primary key (sucursal_id, producto_id)
);
create index if not exists idx_inventario_sucursal_producto on public.inventario_sucursal(producto_id);

insert into public.inventario_sucursal (sucursal_id, producto_id, cantidad, stock_minimo, estado)
select s.id, p.id,
       case when s.es_principal and p.tipo = 'Producto' then p.cantidad_disponible else 0 end,
       case when p.tipo = 'Producto' then p.stock_minimo else 0 end,
       p.estado
from public.productos p
join public.sucursales s on s.empresa_id = p.empresa_id
on conflict (sucursal_id, producto_id) do nothing;

alter table public.entradas add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;
alter table public.salidas add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;
alter table public.cotizaciones add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;
alter table public.facturas add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;
alter table public.citas add column if not exists sucursal_id bigint references public.sucursales(id) on delete restrict;

update public.entradas x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;
update public.salidas x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;
update public.cotizaciones x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;
update public.facturas x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;
update public.citas x set sucursal_id = s.id from public.sucursales s
 where x.sucursal_id is null and s.empresa_id = x.empresa_id and s.es_principal;

alter table public.entradas alter column sucursal_id set not null;
alter table public.salidas alter column sucursal_id set not null;
alter table public.cotizaciones alter column sucursal_id set not null;
alter table public.facturas alter column sucursal_id set not null;
alter table public.citas alter column sucursal_id set not null;
create index if not exists idx_entradas_sucursal on public.entradas(sucursal_id);
create index if not exists idx_salidas_sucursal on public.salidas(sucursal_id);
create index if not exists idx_cotizaciones_sucursal on public.cotizaciones(sucursal_id);
create index if not exists idx_facturas_sucursal on public.facturas(sucursal_id);

create table if not exists public.solicitudes_transferencia (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  sucursal_solicitante_id bigint not null references public.sucursales(id) on delete restrict,
  sucursal_origen_id bigint not null references public.sucursales(id) on delete restrict,
  solicitada_por uuid not null references auth.users(id) on delete restrict,
  atendida_por uuid references auth.users(id) on delete restrict,
  estado text not null default 'Solicitada' check (estado in ('Solicitada','Aprobada','Aprobada parcialmente','Rechazada','Preparando','En tránsito','Recibida','Completada','Cancelada')),
  observaciones text,
  respuesta text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check (sucursal_solicitante_id <> sucursal_origen_id)
);
create index if not exists idx_transferencias_empresa on public.solicitudes_transferencia(empresa_id);
create index if not exists idx_transferencias_solicitante on public.solicitudes_transferencia(sucursal_solicitante_id);
create index if not exists idx_transferencias_origen on public.solicitudes_transferencia(sucursal_origen_id);

create table if not exists public.solicitud_transferencia_detalles (
  id bigint generated always as identity primary key,
  solicitud_id bigint not null references public.solicitudes_transferencia(id) on delete cascade,
  producto_id bigint not null references public.productos(id) on delete restrict,
  cantidad_solicitada integer not null check (cantidad_solicitada > 0),
  cantidad_aprobada integer not null default 0 check (cantidad_aprobada >= 0 and cantidad_aprobada <= cantidad_solicitada),
  unique (solicitud_id, producto_id)
);

create or replace function public.resolver_sucursal_activa(p_sucursal_id bigint default null)
returns bigint language plpgsql security definer set search_path = public stable as $$
declare v_sucursal bigint;
begin
  if auth.uid() is null then return null; end if;
  if p_sucursal_id is not null then
    select s.id into v_sucursal
    from sucursales s
    join miembro_sucursales ms on ms.sucursal_id = s.id
    join empresa_miembros m on m.id = ms.miembro_id
    where s.id = p_sucursal_id and s.estado = 'Activa'
      and m.usuario_id = auth.uid() and m.estado = 'Activo';
    if v_sucursal is null then raise exception 'No tienes acceso a esa sucursal.'; end if;
    return v_sucursal;
  end if;
  select s.id into v_sucursal
  from empresa_miembros m
  join miembro_sucursales ms on ms.miembro_id = m.id
  join sucursales s on s.id = ms.sucursal_id and s.estado = 'Activa'
  where m.usuario_id = auth.uid() and m.estado = 'Activo'
  order by ms.es_predeterminada desc, s.es_principal desc, s.id
  limit 1;
  return v_sucursal;
end;
$$;

create or replace function public.mi_sucursal_id()
returns bigint language sql security definer set search_path = public stable as $$
  select coalesce(nullif(current_setting('app.sucursal_id', true), '')::bigint,
                  public.resolver_sucursal_activa(null));
$$;

create or replace function public.asignar_sucursal_operacion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.sucursal_id is null then
    new.sucursal_id := public.mi_sucursal_id();
  end if;
  if new.sucursal_id is null then
    select id into new.sucursal_id from sucursales
     where empresa_id = new.empresa_id and es_principal limit 1;
  end if;
  if not exists (select 1 from sucursales where id = new.sucursal_id and empresa_id = new.empresa_id) then
    raise exception 'La sucursal no pertenece a la empresa de la operación.';
  end if;
  return new;
end;
$$;

do $$ declare t text; begin
  foreach t in array array['entradas','salidas','cotizaciones','facturas','citas'] loop
    execute format('drop trigger if exists trg_05_asignar_sucursal on public.%I', t);
    execute format('create trigger trg_05_asignar_sucursal before insert on public.%I for each row execute function public.asignar_sucursal_operacion()', t);
  end loop;
end $$;

create or replace function public.inventario_sucursal_nuevo_producto()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into inventario_sucursal(sucursal_id, producto_id, cantidad, stock_minimo, estado)
  select id, new.id, 0, case when new.tipo = 'Producto' then new.stock_minimo else 0 end, new.estado
  from sucursales where empresa_id = new.empresa_id and estado = 'Activa'
  on conflict do nothing;
  return new;
end;
$$;
drop trigger if exists trg_producto_crear_inventario_sucursales on public.productos;
create trigger trg_producto_crear_inventario_sucursales after insert on public.productos
for each row execute function public.inventario_sucursal_nuevo_producto();

create or replace function public.aplicar_movimiento_inventario_sucursal()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_delta integer; v_actual integer;
begin
  if exists (select 1 from productos where id = new.producto_id and tipo = 'Servicio') then return new; end if;
  v_delta := case when tg_table_name = 'entradas' then new.cantidad else -new.cantidad end;
  insert into inventario_sucursal(sucursal_id, producto_id, cantidad, stock_minimo)
  select new.sucursal_id, p.id, 0, p.stock_minimo from productos p where p.id = new.producto_id
  on conflict do nothing;
  select cantidad into v_actual from inventario_sucursal
   where sucursal_id = new.sucursal_id and producto_id = new.producto_id for update;
  if v_actual + v_delta < 0 then
    raise exception 'Inventario insuficiente en la sucursal seleccionada.';
  end if;
  update inventario_sucursal set cantidad = cantidad + v_delta, actualizado_en = now()
   where sucursal_id = new.sucursal_id and producto_id = new.producto_id;
  return new;
end;
$$;
drop trigger if exists trg_entradas_inventario_sucursal on public.entradas;
create trigger trg_entradas_inventario_sucursal after insert on public.entradas
for each row execute function public.aplicar_movimiento_inventario_sucursal();
drop trigger if exists trg_salidas_inventario_sucursal on public.salidas;
create trigger trg_salidas_inventario_sucursal after insert on public.salidas
for each row execute function public.aplicar_movimiento_inventario_sucursal();

create or replace function public.asignar_duenos_a_sucursal()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into miembro_sucursales(miembro_id, sucursal_id, es_predeterminada)
  select id, new.id, false from empresa_miembros
   where empresa_id = new.empresa_id and rol = 'dueño' and estado = 'Activo'
  on conflict do nothing;
  insert into inventario_sucursal(sucursal_id, producto_id, cantidad, stock_minimo, estado)
  select new.id, id, 0, case when tipo = 'Producto' then stock_minimo else 0 end, estado
  from productos where empresa_id = new.empresa_id on conflict do nothing;
  return new;
end;
$$;
drop trigger if exists trg_sucursal_asignar_duenos on public.sucursales;
create trigger trg_sucursal_asignar_duenos after insert on public.sucursales
for each row execute function public.asignar_duenos_a_sucursal();

create or replace function public.asignar_sucursal_principal_nuevo_miembro()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into miembro_sucursales(miembro_id, sucursal_id, es_predeterminada)
  select new.id, id, true from sucursales where empresa_id=new.empresa_id and es_principal
  on conflict do nothing;
  return new;
end;
$$;
drop trigger if exists trg_miembro_asignar_sucursal_principal on public.empresa_miembros;
create trigger trg_miembro_asignar_sucursal_principal after insert on public.empresa_miembros
for each row execute function public.asignar_sucursal_principal_nuevo_miembro();

create or replace function public.crear_sucursal_principal_empresa()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into sucursales(empresa_id,nombre,codigo,es_principal)
  values(new.id,'Sucursal Principal','PRINCIPAL',true)
  on conflict (empresa_id,codigo) do nothing;
  return new;
end;
$$;
drop trigger if exists trg_empresa_crear_sucursal_principal on public.empresas;
create trigger trg_empresa_crear_sucursal_principal after insert on public.empresas
for each row execute function public.crear_sucursal_principal_empresa();

alter table public.sucursales enable row level security;
alter table public.miembro_sucursales enable row level security;
alter table public.inventario_sucursal enable row level security;
alter table public.solicitudes_transferencia enable row level security;
alter table public.solicitud_transferencia_detalles enable row level security;

drop policy if exists sucursales_empresa on public.sucursales;
create policy sucursales_empresa on public.sucursales for all to authenticated
 using (public.tiene_permiso(empresa_id, 'productos.ver'))
 with check (public.tiene_permiso(empresa_id, 'empresa.editar'));
drop policy if exists miembro_sucursales_empresa on public.miembro_sucursales;
create policy miembro_sucursales_empresa on public.miembro_sucursales for all to authenticated
  using (exists (select 1 from empresa_miembros m where m.id = miembro_id and public.tiene_permiso(m.empresa_id, 'miembros.ver')))
  with check (exists (select 1 from empresa_miembros m where m.id = miembro_id and public.tiene_permiso(m.empresa_id, 'miembros.gestionar')));
drop policy if exists miembro_sucursales_propias on public.miembro_sucursales;
create policy miembro_sucursales_propias on public.miembro_sucursales for select to authenticated
  using (exists (select 1 from empresa_miembros m where m.id = miembro_id and m.usuario_id = auth.uid() and m.estado = 'Activo'));
drop policy if exists inventario_sucursal_empresa on public.inventario_sucursal;
create policy inventario_sucursal_empresa on public.inventario_sucursal for all to authenticated
 using (exists (select 1 from sucursales s where s.id = sucursal_id and public.tiene_permiso(s.empresa_id, 'productos.ver')))
 with check (exists (select 1 from sucursales s where s.id = sucursal_id and public.tiene_permiso(s.empresa_id, 'productos.ver')));
drop policy if exists transferencias_empresa on public.solicitudes_transferencia;
create policy transferencias_empresa on public.solicitudes_transferencia for all to authenticated
 using (public.tiene_permiso(empresa_id, 'productos.ver'))
 with check (public.tiene_permiso(empresa_id, 'productos.ver'));
drop policy if exists transferencia_detalles_empresa on public.solicitud_transferencia_detalles;
create policy transferencia_detalles_empresa on public.solicitud_transferencia_detalles for all to authenticated
 using (exists (select 1 from solicitudes_transferencia st where st.id = solicitud_id and public.tiene_permiso(st.empresa_id, 'productos.ver')))
 with check (exists (select 1 from solicitudes_transferencia st where st.id = solicitud_id and public.tiene_permiso(st.empresa_id, 'productos.ver')));

grant execute on function public.resolver_sucursal_activa(bigint) to authenticated;
grant execute on function public.mi_sucursal_id() to authenticated;

-- Mantiene el canal de reportes de solo lectura agregado por 004, pero limita
-- las operaciones y el inventario a la sucursal activa. Al ser SECURITY
-- DEFINER puede leer las tablas aunque el empleado solo tenga reportes.ver;
-- la comprobación inicial sigue siendo la frontera de autorización.
create or replace function public.datos_reportes()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then
    raise exception 'Tu usuario no tiene una sucursal activa.';
  end if;

  return jsonb_build_object(
    'productos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.id)
      from (
        select p.*,
          coalesce(i.cantidad, 0)::int as cantidad_disponible,
          p.cantidad_disponible::int as cantidad_consolidada,
          greatest(
            coalesce(i.cantidad, 0) - coalesce((
              select sum(cd.cantidad)
              from cotizacion_detalles cd
              join cotizaciones c on c.id = cd.cotizacion_id
              where cd.producto_id = p.id
                and c.sucursal_id = v_sucursal_id
                and c.estado = 'Pendiente'
            ), 0),
            0
          )::int as stock_disponible
        from productos p
        left join inventario_sucursal i
          on i.producto_id = p.id and i.sucursal_id = v_sucursal_id
        where p.empresa_id = v_empresa_id
      ) x
    ), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(e order by e.id) from entradas e where e.empresa_id = v_empresa_id and e.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(s order by s.id) from salidas s where s.empresa_id = v_empresa_id and s.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(c order by c.id) from cotizaciones c where c.empresa_id = v_empresa_id and c.sucursal_id = v_sucursal_id), '[]'::jsonb),
    'clientes', coalesce((select jsonb_agg(c order by lower(c.apellidos), lower(c.nombres), c.id) from clientes c where c.empresa_id = v_empresa_id), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.datos_reportes() from public;
grant execute on function public.datos_reportes() to authenticated;

alter table public.empresas drop constraint if exists empresas_slug_no_reservado;
alter table public.empresas add constraint empresas_slug_no_reservado
  check (slug <> all(array[
    'admin','dashboard','inventario','catalogo','entradas','salidas',
    'cotizaciones','facturas','clientes','proveedores','reportes',
    'miembros','empresa','super','citas','sucursales'
  ]));
