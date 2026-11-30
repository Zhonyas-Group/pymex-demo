-- Coherencia entre cotizaciones, facturas y movimientos de inventario.

drop index if exists public.idx_facturas_cotizacion_unica;
create unique index if not exists idx_facturas_cotizacion_emitida_unica
  on public.facturas(cotizacion_id)
  where cotizacion_id is not null and estado = 'Emitida';

create or replace function public.cotizaciones_proteger_documento()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    if old.estado = 'Aprobada' then
      raise exception 'Una cotización aprobada no se puede eliminar; primero debe revertirse de forma controlada.';
    end if;
    if exists (select 1 from facturas where cotizacion_id = old.id) then
      raise exception 'Una cotización con factura asociada no se puede eliminar.';
    end if;
    return old;
  end if;

  if new.estado is distinct from old.estado
     and exists (select 1 from facturas where cotizacion_id = old.id)
  then
    raise exception 'No se puede cambiar el estado de una cotización que ya tiene factura.';
  end if;
  return new;
end;
$$;

drop trigger if exists cotizaciones_proteger_documento_trigger on public.cotizaciones;
create trigger cotizaciones_proteger_documento_trigger
before update of estado or delete on public.cotizaciones
for each row execute function public.cotizaciones_proteger_documento();

create or replace function public.crear_factura_desde_cotizacion(p_cotizacion_id bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cotizacion record;
  v_factura_id bigint;
  v_numero text;
begin
  select id, empresa_id, cliente_id, subtotal, total, estado
    into v_cotizacion
    from cotizaciones
    where id = p_cotizacion_id
    for update;
  if not found then
    raise exception 'La cotización no existe.';
  end if;
  if not public.tiene_permiso(v_cotizacion.empresa_id, 'facturas.crear') then
    raise exception 'No autorizado.';
  end if;
  if v_cotizacion.estado <> 'Aprobada' then
    raise exception 'Solo se puede facturar una cotización Aprobada.';
  end if;
  if exists (
    select 1 from facturas
    where cotizacion_id = p_cotizacion_id and estado = 'Emitida'
  ) then
    raise exception 'Esta cotización ya tiene una factura emitida.';
  end if;

  insert into facturas (fecha, cliente_id, cotizacion_id, subtotal, total)
  values (current_date, v_cotizacion.cliente_id, p_cotizacion_id, v_cotizacion.subtotal, v_cotizacion.total)
  returning id, numero_factura into v_factura_id, v_numero;

  insert into factura_detalles (factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_factura_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea
  from cotizacion_detalles
  where cotizacion_id = p_cotizacion_id;

  return v_numero;
end;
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
    into v_factura
    from facturas where id = p_id for update;
  if not found then
    raise exception 'La factura no existe.';
  end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.anular') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.estado = 'Anulada' then
    raise exception 'Esta factura ya está anulada.';
  end if;

  -- Solo una venta POS movió stock al emitir la factura. En una factura
  -- derivada, el stock pertenece al ciclo de la cotización aprobada.
  if v_factura.cotizacion_id is null then
    perform 1 from productos
      where id in (select producto_id from factura_detalles where factura_id = p_id)
      for update;

    select jsonb_agg(jsonb_build_object('producto_id', producto_id, 'cantidad', cantidad))
      into v_items_agg
      from (
        select producto_id, sum(cantidad) as cantidad
        from factura_detalles where factura_id = p_id group by producto_id
      ) x;

    perform public._revertir_venta_productos(
      v_items_agg,
      'Entrada compensatoria por anulación de la factura ' || coalesce(v_factura.numero_factura, '')
    );
  end if;

  update facturas set estado = 'Anulada' where id = p_id;
end;
$$;

revoke all on function public.crear_factura_desde_cotizacion(bigint) from public;
grant execute on function public.crear_factura_desde_cotizacion(bigint) to authenticated;
revoke all on function public.anular_factura(bigint) from public;
grant execute on function public.anular_factura(bigint) to authenticated;
