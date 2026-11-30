-- Consistencia de inventario, seguimiento de cobros y agenda operativa.

-- La existencia consolidada es la suma de las sucursales. Repara cualquier
-- diferencia histórica (incluida la detectada antes de esta migración).
update public.productos p
set cantidad_disponible = coalesce((
  select sum(i.cantidad)::int
  from public.inventario_sucursal i
  where i.producto_id = p.id
), 0),
actualizado_en = now()
where p.tipo <> 'Servicio'
  and p.cantidad_disponible <> coalesce((
    select sum(i.cantidad)::int
    from public.inventario_sucursal i
    where i.producto_id = p.id
  ), 0);

update public.productos
set cantidad_disponible = 0, actualizado_en = now()
where tipo = 'Servicio' and cantidad_disponible <> 0;

-- Condiciones de crédito de una factura. El NULL conserva el significado de
-- "sin vencimiento pactado" para documentos históricos.
alter table public.facturas
  add column if not exists fecha_vencimiento date,
  add column if not exists condiciones_pago text;

create index if not exists idx_facturas_sucursal_fecha_desc
  on public.facturas(sucursal_id, fecha desc, id desc);
create index if not exists idx_facturas_sucursal_vencimiento
  on public.facturas(sucursal_id, fecha_vencimiento)
  where estado = 'Emitida' and fecha_vencimiento is not null;
create index if not exists idx_cotizaciones_sucursal_fecha_desc
  on public.cotizaciones(sucursal_id, fecha desc, id desc);

-- Recurso/responsable permite distinguir agendas. Dos citas activas para el
-- mismo recurso no pueden cruzarse, pero sí pueden coincidir recursos distintos.
alter table public.citas
  add column if not exists responsable text not null default 'Agenda general',
  add column if not exists recordatorio_minutos integer not null default 60;

alter table public.citas drop constraint if exists citas_recordatorio_valido;
alter table public.citas add constraint citas_recordatorio_valido
  check (recordatorio_minutos between 0 and 10080);

create index if not exists idx_citas_sucursal_recurso_horario
  on public.citas(sucursal_id, fecha, lower(responsable), hora_inicio, hora_fin);

create or replace function public.citas_evitar_solapamiento()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.responsable := coalesce(nullif(btrim(new.responsable), ''), 'Agenda general');
  if new.estado <> 'Cancelada' and exists (
    select 1
    from public.citas c
    where c.sucursal_id = new.sucursal_id
      and c.fecha = new.fecha
      and lower(btrim(c.responsable)) = lower(btrim(new.responsable))
      and c.estado <> 'Cancelada'
      and c.id <> coalesce(new.id, 0)
      and new.hora_inicio < c.hora_fin
      and new.hora_fin > c.hora_inicio
  ) then
    raise exception 'El responsable o recurso ya tiene otra cita en ese horario.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_20_citas_evitar_solapamiento on public.citas;
create trigger trg_20_citas_evitar_solapamiento
  before insert or update on public.citas
  for each row execute function public.citas_evitar_solapamiento();

