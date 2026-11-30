-- Soporte auditado del operador, exportaciones y solicitudes de privacidad.

create table if not exists public.soporte_accesos (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  actor_usuario_id uuid not null references auth.users(id) on delete restrict,
  motivo text not null check (char_length(btrim(motivo)) between 10 and 500),
  duracion_horas integer not null check (duracion_horas between 1 and 72),
  estado text not null default 'Activo' check (estado in ('Activo','Cerrado')),
  expira_en timestamptz not null,
  cerrado_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists idx_soporte_empresa on public.soporte_accesos(empresa_id, creado_en desc);
create index if not exists idx_soporte_actor on public.soporte_accesos(actor_usuario_id, creado_en desc);

create table if not exists public.solicitudes_datos (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  cliente_id bigint references public.clientes(id) on delete set null,
  tipo text not null check (tipo in ('Entrega','Corrección','Eliminación')),
  solicitante_nombre text not null check (char_length(btrim(solicitante_nombre)) between 2 and 160),
  solicitante_contacto text not null check (char_length(btrim(solicitante_contacto)) between 3 and 254),
  detalle text not null check (char_length(btrim(detalle)) between 10 and 1000),
  estado text not null default 'Recibida'
    check (estado in ('Recibida','En revisión','Completada','Rechazada')),
  resolucion text,
  creada_por uuid not null references auth.users(id) on delete restrict,
  resuelta_por uuid references auth.users(id) on delete restrict,
  resuelta_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists idx_solicitudes_datos_empresa on public.solicitudes_datos(empresa_id, creado_en desc);
create index if not exists idx_solicitudes_datos_cliente on public.solicitudes_datos(cliente_id);

create or replace function public.solicitud_datos_validar_cliente()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.cliente_id is not null and not exists (
    select 1 from clientes c where c.id=new.cliente_id and c.empresa_id=new.empresa_id
  ) then
    raise exception 'El cliente no pertenece a esta empresa.';
  end if;
  return new;
end;
$$;
drop trigger if exists solicitudes_datos_validar_cliente_trigger on public.solicitudes_datos;
create trigger solicitudes_datos_validar_cliente_trigger
before insert or update of empresa_id, cliente_id on public.solicitudes_datos
for each row execute function public.solicitud_datos_validar_cliente();

alter table public.soporte_accesos enable row level security;
alter table public.solicitudes_datos enable row level security;

drop policy if exists soporte_superadmin on public.soporte_accesos;
drop policy if exists soporte_superadmin_select on public.soporte_accesos;
drop policy if exists soporte_superadmin_insert on public.soporte_accesos;
drop policy if exists soporte_superadmin_update on public.soporte_accesos;
create policy soporte_superadmin_select on public.soporte_accesos
  for select to authenticated using (public.es_super_administrador());
create policy soporte_superadmin_insert on public.soporte_accesos
  for insert to authenticated
  with check (public.es_super_administrador() and actor_usuario_id = auth.uid());
create policy soporte_superadmin_update on public.soporte_accesos
  for update to authenticated
  using (public.es_super_administrador())
  with check (public.es_super_administrador());

drop policy if exists solicitudes_datos_partes on public.solicitudes_datos;
create policy solicitudes_datos_partes on public.solicitudes_datos
  for all to authenticated
  using (
    public.es_super_administrador()
    or exists (
      select 1 from empresa_miembros m
      where m.empresa_id = solicitudes_datos.empresa_id
        and m.usuario_id = auth.uid() and m.estado = 'Activo' and m.rol = 'dueño'
    )
  )
  with check (
    public.es_super_administrador()
    or exists (
      select 1 from empresa_miembros m
      where m.empresa_id = solicitudes_datos.empresa_id
        and m.usuario_id = auth.uid() and m.estado = 'Activo' and m.rol = 'dueño'
    )
  );

create or replace function public.exportar_datos_empresa(
  p_empresa_id bigint,
  p_cliente_id bigint default null,
  p_acceso_id bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_es_dueno boolean;
  v_soporte_valido boolean;
  v_empresa record;
begin
  select exists (
    select 1 from empresa_miembros m
    where m.empresa_id = p_empresa_id and m.usuario_id = auth.uid()
      and m.estado = 'Activo' and m.rol = 'dueño'
  ) into v_es_dueno;

  select exists (
    select 1 from soporte_accesos a
    where a.id = p_acceso_id and a.empresa_id = p_empresa_id
      and a.actor_usuario_id = auth.uid() and a.estado = 'Activo'
      and a.expira_en > now() and a.cerrado_en is null
  ) into v_soporte_valido;

  if not v_es_dueno and not v_soporte_valido then
    raise exception 'Abre una sesión auditada de soporte para acceder a estos datos.';
  end if;

  select * into v_empresa from empresas where id = p_empresa_id;
  if not found then raise exception 'La empresa no existe.'; end if;

  if p_cliente_id is not null then
    if not exists (select 1 from clientes where id = p_cliente_id and empresa_id = p_empresa_id) then
      raise exception 'El cliente no pertenece a esta empresa.';
    end if;
    return jsonb_build_object(
      'generado_en', now(),
      'alcance', 'cliente',
      'empresa', to_jsonb(v_empresa),
      'cliente', (select to_jsonb(c) from clientes c where c.id = p_cliente_id),
      'cotizaciones', coalesce((select jsonb_agg(to_jsonb(c) order by c.id) from cotizaciones c where c.empresa_id=p_empresa_id and c.cliente_id=p_cliente_id), '[]'::jsonb),
      'cotizacion_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from cotizacion_detalles d join cotizaciones c on c.id=d.cotizacion_id where c.empresa_id=p_empresa_id and c.cliente_id=p_cliente_id), '[]'::jsonb),
      'facturas', coalesce((select jsonb_agg(to_jsonb(f) order by f.id) from facturas f where f.empresa_id=p_empresa_id and f.cliente_id=p_cliente_id), '[]'::jsonb),
      'factura_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from factura_detalles d join facturas f on f.id=d.factura_id where f.empresa_id=p_empresa_id and f.cliente_id=p_cliente_id), '[]'::jsonb),
      'factura_pagos', coalesce((select jsonb_agg(to_jsonb(p) order by p.id) from factura_pagos p join facturas f on f.id=p.factura_id where f.empresa_id=p_empresa_id and f.cliente_id=p_cliente_id), '[]'::jsonb),
      'citas', coalesce((select jsonb_agg(to_jsonb(c) order by c.id) from citas c where c.empresa_id=p_empresa_id and c.cliente_id=p_cliente_id), '[]'::jsonb)
    );
  end if;

  return jsonb_build_object(
    'generado_en', now(),
    'alcance', 'empresa_completa',
    'empresa', to_jsonb(v_empresa),
    'sucursales', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from sucursales x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'miembros', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from empresa_miembros x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'productos', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from productos x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'proveedores', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from proveedores x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'clientes', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from clientes x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from entradas x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from salidas x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from cotizaciones x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'cotizacion_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from cotizacion_detalles d join cotizaciones c on c.id=d.cotizacion_id where c.empresa_id=p_empresa_id), '[]'::jsonb),
    'facturas', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from facturas x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'factura_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from factura_detalles d join facturas f on f.id=d.factura_id where f.empresa_id=p_empresa_id), '[]'::jsonb),
    'factura_pagos', coalesce((select jsonb_agg(to_jsonb(p) order by p.id) from factura_pagos p join facturas f on f.id=p.factura_id where f.empresa_id=p_empresa_id), '[]'::jsonb),
    'citas', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from citas x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'inventario_sucursal', coalesce((select jsonb_agg(to_jsonb(i) order by i.sucursal_id,i.producto_id) from inventario_sucursal i join sucursales s on s.id=i.sucursal_id where s.empresa_id=p_empresa_id), '[]'::jsonb),
    'transferencias', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from solicitudes_transferencia x where x.empresa_id=p_empresa_id), '[]'::jsonb),
    'transferencia_detalles', coalesce((select jsonb_agg(to_jsonb(d) order by d.id) from solicitud_transferencia_detalles d join solicitudes_transferencia t on t.id=d.solicitud_id where t.empresa_id=p_empresa_id), '[]'::jsonb),
    'solicitudes_datos', coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from solicitudes_datos x where x.empresa_id=p_empresa_id), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.exportar_datos_empresa(bigint,bigint,bigint) from public;
grant execute on function public.exportar_datos_empresa(bigint,bigint,bigint) to authenticated;
