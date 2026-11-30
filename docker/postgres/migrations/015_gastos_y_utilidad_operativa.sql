-- Gastos operativos y utilidad sin impuestos.
-- El costo de venta usa el promedio ponderado acumulado de las entradas del
-- producto en la sucursal hasta la fecha de cada salida por Venta.

create table if not exists public.gastos (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references public.empresas(id) on delete cascade,
  sucursal_id bigint not null references public.sucursales(id) on delete restrict,
  fecha date not null,
  categoria text not null check (categoria in ('Nómina','Alquiler','Servicios','Transporte','Mantenimiento','Mercadeo','Suministros','Comisiones','Otros')),
  concepto text not null check (char_length(btrim(concepto)) between 3 and 160),
  monto numeric(14,2) not null check (monto > 0),
  metodo_pago text not null default 'Otro' check (metodo_pago in ('Efectivo','Transferencia','Tarjeta','Cheque','Otro')),
  observaciones text,
  estado text not null default 'Activo' check (estado in ('Activo','Anulado')),
  registrado_por uuid not null references auth.users(id) on delete restrict,
  anulado_por uuid references auth.users(id) on delete restrict,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists idx_gastos_sucursal_fecha
  on public.gastos(sucursal_id, fecha desc, id desc);
create index if not exists idx_entradas_sucursal_producto_fecha
  on public.entradas(sucursal_id, producto_id, fecha, id);

create or replace function public.gastos_asignar_contexto()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.empresa_id := public.mi_empresa_id();
  new.sucursal_id := public.mi_sucursal_id();
  new.registrado_por := auth.uid();
  new.concepto := btrim(new.concepto);
  new.observaciones := nullif(btrim(new.observaciones), '');
  if new.empresa_id is null or new.sucursal_id is null or new.registrado_por is null then
    raise exception 'No hay una empresa y sucursal activas.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_00_gastos_asignar_contexto on public.gastos;
create trigger trg_00_gastos_asignar_contexto
  before insert on public.gastos
  for each row execute function public.gastos_asignar_contexto();

alter table public.gastos enable row level security;
drop policy if exists gastos_select on public.gastos;
create policy gastos_select on public.gastos for select to authenticated
  using (public.tiene_permiso(empresa_id, 'gastos.ver'));
drop policy if exists gastos_insert on public.gastos;
create policy gastos_insert on public.gastos for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'gastos.crear'));
drop policy if exists gastos_update on public.gastos;
create policy gastos_update on public.gastos for update to authenticated
  using (public.tiene_permiso(empresa_id, 'gastos.anular'))
  with check (public.tiene_permiso(empresa_id, 'gastos.anular'));

grant select, insert, update on public.gastos to authenticated;
grant usage, select on sequence public.gastos_id_seq to authenticated;

create or replace function public.datos_financieros_mensuales(p_mes date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_inicio date;
  v_fin date;
  v_inicio_anterior date;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;

  v_inicio := date_trunc('month', p_mes)::date;
  v_fin := (v_inicio + interval '1 month')::date;
  v_inicio_anterior := (v_inicio - interval '1 month')::date;

  return jsonb_build_object(
    'periodo', to_char(v_inicio, 'YYYY-MM'),
    'sucursal', (select jsonb_build_object('id', s.id, 'nombre', s.nombre) from sucursales s where s.id=v_sucursal_id),
    'facturas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
        select f.*,c.nombre cliente,
          coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0) pagado,
          case when f.estado='Emitida' then greatest(f.total-coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0),0) else 0 end saldo_pendiente
        from facturas f left join clientes c on c.id=f.cliente_id
        where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.fecha>=v_inicio and f.fecha<v_fin
      ) x
    ),'[]'::jsonb),
    'pagos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
        select p.*,f.numero_factura,c.nombre cliente from factura_pagos p
        join facturas f on f.id=p.factura_id left join clientes c on c.id=f.cliente_id
        where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and p.estado='Activo' and p.fecha>=v_inicio and p.fecha<v_fin
      ) x
    ),'[]'::jsonb),
    'entradas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
        select e.*,p.codigo producto_codigo,p.nombre producto,e.cantidad*e.precio_compra_historico costo_total
        from entradas e join productos p on p.id=e.producto_id
        where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha>=v_inicio and e.fecha<v_fin
      ) x
    ),'[]'::jsonb),
    'salidas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
        select s.*,p.codigo producto_codigo,p.nombre producto,
          case when s.motivo='Venta' then round(s.cantidad*coalesce((
            select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0)
            from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and e.fecha<=s.fecha
              and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'
          ),0),2) else 0 end costo_venta
        from salidas s join productos p on p.id=s.producto_id
        where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.fecha>=v_inicio and s.fecha<v_fin
      ) x
    ),'[]'::jsonb),
    'gastos', coalesce((
      select jsonb_agg(to_jsonb(g) order by g.fecha,g.id) from gastos g
      where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.fecha>=v_inicio and g.fecha<v_fin
    ),'[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas',coalesce((select sum(f.total) from facturas f where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.estado='Emitida' and f.fecha>=v_inicio_anterior and f.fecha<v_inicio),0),
      'compras',coalesce((select sum(e.cantidad*e.precio_compra_historico) from entradas e where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha>=v_inicio_anterior and e.fecha<v_inicio and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),
      'costo_ventas',coalesce((select sum(round(s.cantidad*coalesce((select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0) from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and e.fecha<=s.fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),2)) from salidas s where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.motivo='Venta' and s.fecha>=v_inicio_anterior and s.fecha<v_inicio),0),
      'gastos',coalesce((select sum(g.monto) from gastos g where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.estado='Activo' and g.fecha>=v_inicio_anterior and g.fecha<v_inicio),0)
    )
  );
end;
$$;

revoke all on function public.datos_financieros_mensuales(date) from public;
grant execute on function public.datos_financieros_mensuales(date) to authenticated;
