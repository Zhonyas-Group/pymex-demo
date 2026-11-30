-- Permite modificar una cotización en estado Pendiente: cliente, fecha,
-- observaciones y líneas de detalle. Rechaza si el estado no es Pendiente.
-- No crea ni elimina clientes — el servidor resuelve el cliente_id antes
-- de llamar esta función.
--
-- Alineada con el resto de RPCs multi-sucursal:
--   * Solo la sucursal activa del caller puede editar (mismo patrón que
--     cambiar_estado_cotizacion / crear_factura_desde_cotizacion en 021).
--   * Cada precio se valida contra el piso de costo promedio ponderado
--     acumulado hasta p_fecha y el tope de precio_venta del producto — misma
--     fórmula que validarPreciosVenta (server) y precio_sugerido_cotizacion.
--   * Los servicios (tipo = 'Servicio') tienen costo 0 → sin piso efectivo.

create or replace function public.editar_cotizacion(
  p_id             bigint,
  p_cliente_id     bigint,
  p_fecha          date,
  p_observaciones  text,
  p_items          jsonb   -- [{producto_id, cantidad, precio_unitario_historico}]
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_empresa_id  bigint;
  v_sucursal_id bigint;
  v_estado      text;
  v_subtotal    numeric(12,2);
  v_distintas   int;
  v_propios     int;
  v_item        jsonb;
  v_producto    record;
  v_cantidad    int;
  v_precio      numeric(12,2);
  v_costo       numeric(12,2);
  v_precio_lista numeric(12,2);
begin
  select empresa_id, sucursal_id, estado
    into v_empresa_id, v_sucursal_id, v_estado
    from cotizaciones where id = p_id for update;
  if not found then
    raise exception 'Cotización no encontrada.';
  end if;
  if not public.tiene_permiso(v_empresa_id, 'cotizaciones.crear') then
    raise exception 'No autorizado.';
  end if;
  if v_sucursal_id <> public.mi_sucursal_id() then
    raise exception 'La cotización no pertenece a la sucursal activa.';
  end if;
  if v_estado <> 'Pendiente' then
    raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int <= 0) then
    raise exception 'Todas las cantidades deben ser mayores que cero.';
  end if;
  if exists (select 1 from (
    select (it->>'producto_id')::bigint id, count(*) c
      from jsonb_array_elements(p_items) it group by 1
    ) x where c > 1
  ) then
    raise exception 'Cada producto o servicio debe aparecer una sola vez.';
  end if;

  v_distintas := (select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items) it);
  select count(*) into v_propios
    from (select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items) it) req
    join productos p on p.id = req.id and p.empresa_id = v_empresa_id and p.estado = 'Activo';
  if v_propios <> v_distintas then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  if p_cliente_id is not null then
    if not exists (select 1 from clientes where id = p_cliente_id and empresa_id = v_empresa_id) then
      raise exception 'El cliente seleccionado no pertenece a esta empresa.';
    end if;
  end if;

  -- Piso de costo + tope de precio de lista, item por item. Misma fórmula
  -- que validarPreciosVenta (server) y precio_sugerido_cotizacion (021).
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_cantidad := (v_item->>'cantidad')::int;
    select id, nombre, tipo, round(precio_venta, 2) as precio_venta
      into v_producto from productos where id = (v_item->>'producto_id')::bigint;
    v_precio_lista := v_producto.precio_venta;
    select case when v_producto.tipo = 'Servicio' then 0 else coalesce(round(
      sum(e.cantidad * e.precio_compra_historico) / nullif(sum(e.cantidad), 0), 2
    ), 0) end into v_costo
      from entradas e
      where e.producto_id = v_producto.id and e.sucursal_id = v_sucursal_id
        and e.fecha <= p_fecha
        and lower(coalesce(e.observaciones, '')) not like 'entrada compensatoria%';
    v_costo := coalesce(v_costo, 0);
    if v_precio_lista < v_costo then
      raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',
        v_producto.nombre, to_char(v_costo, 'FM999999999990.00');
    end if;
    v_precio := round((v_item->>'precio_unitario_historico')::numeric, 2);
    if not (v_precio >= 0) then
      raise exception 'El precio de % no es válido.', v_producto.nombre;
    end if;
    if v_precio < v_costo then
      raise exception 'El precio de % no puede ser menor que su costo (%).',
        v_producto.nombre, to_char(v_costo, 'FM999999999990.00');
    end if;
    if v_precio > v_precio_lista then
      raise exception 'El precio de % no puede superar su precio de venta (%).',
        v_producto.nombre, to_char(v_precio_lista, 'FM999999999990.00');
    end if;
  end loop;

  delete from cotizacion_detalles where cotizacion_id = p_id;

  insert into cotizacion_detalles (cotizacion_id, producto_id, cantidad, precio_unitario_historico, subtotal_linea)
  select p_id,
         (it->>'producto_id')::bigint,
         (it->>'cantidad')::int,
         round((it->>'precio_unitario_historico')::numeric, 2),
         round((it->>'cantidad')::int * (it->>'precio_unitario_historico')::numeric, 2)
    from jsonb_array_elements(p_items) it;

  select coalesce(sum(subtotal_linea), 0) into v_subtotal
    from cotizacion_detalles where cotizacion_id = p_id;

  update cotizaciones set
    cliente_id    = coalesce(p_cliente_id, cliente_id),
    fecha         = p_fecha,
    observaciones = nullif(btrim(coalesce(p_observaciones, '')), ''),
    subtotal      = v_subtotal,
    total         = v_subtotal
  where id = p_id;
end;
$$;

revoke all on function public.editar_cotizacion(bigint, bigint, date, text, jsonb) from public;
grant execute on function public.editar_cotizacion(bigint, bigint, date, text, jsonb) to authenticated;
