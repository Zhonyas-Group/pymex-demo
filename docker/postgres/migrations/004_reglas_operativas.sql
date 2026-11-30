-- Suspension de empresas, nombres estructurados y pagos anulados.

alter table public.clientes add column if not exists nombres text;
alter table public.clientes add column if not exists apellidos text;

update public.clientes
set nombres = split_part(btrim(nombre), ' ', 1),
    apellidos = nullif(btrim(substr(btrim(nombre), length(split_part(btrim(nombre), ' ', 1)) + 1)), '')
where nombres is null;

create or replace function public.clientes_sincronizar_nombre()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if coalesce(btrim(new.nombres), '') = '' then
    new.nombres := split_part(btrim(new.nombre), ' ', 1);
    new.apellidos := nullif(btrim(substr(btrim(new.nombre), length(new.nombres) + 1)), '');
  else
    new.nombres := btrim(new.nombres);
    new.apellidos := nullif(btrim(coalesce(new.apellidos, '')), '');
    new.nombre := concat_ws(' ', new.nombres, new.apellidos);
  end if;
  return new;
end;
$$;

drop trigger if exists clientes_sincronizar_nombre_trigger on public.clientes;
create trigger clientes_sincronizar_nombre_trigger
before insert or update of nombre, nombres, apellidos on public.clientes
for each row execute function public.clientes_sincronizar_nombre();

alter table public.clientes alter column nombres set not null;
create index if not exists idx_clientes_nombre_orden
  on public.clientes(empresa_id, lower(apellidos), lower(nombres));

alter table public.factura_pagos
  add column if not exists estado text not null default 'Activo';
alter table public.factura_pagos drop constraint if exists factura_pagos_estado_check;
alter table public.factura_pagos add constraint factura_pagos_estado_check
  check (estado in ('Activo', 'Anulado'));

create or replace function public.saldo_pagos_por_factura()
returns table(factura_id bigint, pagado numeric, saldo numeric)
language sql
security definer
set search_path = public
stable
as $$
  select f.id,
         case when f.estado = 'Anulada' then 0 else coalesce(p.pagado, 0) end::numeric(12,2),
         case when f.estado = 'Anulada' then 0 else greatest(f.total - coalesce(p.pagado, 0), 0) end::numeric(12,2)
  from facturas f
  left join (
    select factura_id, sum(monto) as pagado
    from factura_pagos
    where estado = 'Activo'
    group by factura_id
  ) p on p.factura_id = f.id;
$$;

create or replace function public.anular_factura(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record;
  v_items_agg jsonb;
begin
  select id, empresa_id, numero_factura, estado, cotizacion_id
    into v_factura from facturas where id = p_id for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.anular') then raise exception 'No autorizado.'; end if;
  if v_factura.estado = 'Anulada' then raise exception 'Esta factura ya está anulada.'; end if;

  if v_factura.cotizacion_id is null then
    perform 1 from productos
      where id in (select producto_id from factura_detalles where factura_id = p_id)
      for update;
    select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
      into v_items_agg
      from (select producto_id, sum(cantidad) cantidad from factura_detalles where factura_id = p_id group by producto_id) x;
    perform public._revertir_venta_productos(
      v_items_agg,
      'Entrada compensatoria por anulación de la factura ' || coalesce(v_factura.numero_factura, '')
    );
  end if;

  update factura_pagos set estado = 'Anulado' where factura_id = p_id and estado = 'Activo';
  update facturas set estado = 'Anulada' where id = p_id;
end;
$$;

create or replace function public.tiene_permiso(p_empresa_id bigint, p_permiso text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from empresa_miembros m
    join empresas e on e.id = m.empresa_id and e.estado = 'Activa'
    where m.usuario_id = auth.uid()
      and m.empresa_id = p_empresa_id
      and m.estado = 'Activo'
      and (m.rol = 'dueño' or p_permiso = any(m.permisos))
  );
$$;

create or replace function public.eliminar_pago_factura(p_pago_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pago record;
begin
  select id, empresa_id, estado into v_pago from factura_pagos where id = p_pago_id for update;
  if not found then raise exception 'El pago no existe.'; end if;
  if not public.tiene_permiso(v_pago.empresa_id, 'facturas.registrar_pago') then raise exception 'No autorizado.'; end if;
  if v_pago.estado = 'Anulado' then raise exception 'Un pago anulado se conserva como historial y no puede eliminarse.'; end if;
  delete from factura_pagos where id = p_pago_id;
end;
$$;

create or replace function public.usar_cliente_existente_cotizacion(p_numero text, p_cliente_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
begin
  select id, empresa_id, cliente_id into v_cotizacion
  from cotizaciones where numero_cotizacion = p_numero for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'cotizaciones.crear') then raise exception 'No autorizado.'; end if;

  select empresa_id into v_cliente_empresa from clientes where id = p_cliente_id;
  if not found or v_cliente_empresa <> v_cotizacion.empresa_id then
    raise exception 'El cliente seleccionado no pertenece a esta empresa.';
  end if;

  v_cliente_temporal := v_cotizacion.cliente_id;
  update cotizaciones set cliente_id = p_cliente_id where id = v_cotizacion.id;
  if v_cliente_temporal <> p_cliente_id
     and not exists (select 1 from cotizaciones where cliente_id = v_cliente_temporal)
     and not exists (select 1 from facturas where cliente_id = v_cliente_temporal)
     and not exists (select 1 from citas where cliente_id = v_cliente_temporal)
  then
    delete from clientes where id = v_cliente_temporal;
  end if;
end;
$$;

create or replace function public.datos_reportes()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then
    raise exception 'No autorizado.';
  end if;

  return jsonb_build_object(
    'productos', coalesce((select jsonb_agg(p order by p.id) from productos p where p.empresa_id = v_empresa_id), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(e order by e.id) from entradas e where e.empresa_id = v_empresa_id), '[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(s order by s.id) from salidas s where s.empresa_id = v_empresa_id), '[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(c order by c.id) from cotizaciones c where c.empresa_id = v_empresa_id), '[]'::jsonb),
    'clientes', coalesce((select jsonb_agg(c order by lower(c.apellidos), lower(c.nombres), c.id) from clientes c where c.empresa_id = v_empresa_id), '[]'::jsonb)
  );
end;
$$;

grant execute on function public.saldo_pagos_por_factura() to authenticated;
grant execute on function public.anular_factura(bigint) to authenticated;
grant execute on function public.eliminar_pago_factura(bigint) to authenticated;
revoke all on function public.usar_cliente_existente_cotizacion(text, bigint) from public;
grant execute on function public.usar_cliente_existente_cotizacion(text, bigint) to authenticated;
revoke all on function public.datos_reportes() from public;
grant execute on function public.datos_reportes() to authenticated;
