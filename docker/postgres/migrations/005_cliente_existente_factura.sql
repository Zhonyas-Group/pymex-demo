-- Permite que la factura rápida reutilice una ficha de cliente seleccionada.
-- crear_factura_pos crea primero un cliente temporal; esta función lo reemplaza
-- dentro de la misma transacción y elimina la ficha temporal si quedó huérfana.

create or replace function public.usar_cliente_existente_factura(p_numero text, p_cliente_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
begin
  select id, empresa_id, cliente_id into v_factura
  from facturas where numero_factura = p_numero for update;
  if not found then raise exception 'La factura no existe.'; end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.crear') then raise exception 'No autorizado.'; end if;

  select empresa_id into v_cliente_empresa from clientes where id = p_cliente_id;
  if not found or v_cliente_empresa <> v_factura.empresa_id then
    raise exception 'El cliente seleccionado no pertenece a esta empresa.';
  end if;

  v_cliente_temporal := v_factura.cliente_id;
  update facturas set cliente_id = p_cliente_id where id = v_factura.id;
  if v_cliente_temporal <> p_cliente_id
     and not exists (select 1 from cotizaciones where cliente_id = v_cliente_temporal)
     and not exists (select 1 from facturas where cliente_id = v_cliente_temporal)
     and not exists (select 1 from citas where cliente_id = v_cliente_temporal)
  then
    delete from clientes where id = v_cliente_temporal;
  end if;
end;
$$;

revoke all on function public.usar_cliente_existente_factura(text, bigint) from public;
grant execute on function public.usar_cliente_existente_factura(text, bigint) to authenticated;
