-- Resumen financiero operativo por mes y sucursal activa.
-- No representa utilidad fiscal: compara ventas facturadas con compras de inventario.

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
  if v_sucursal_id is null then
    raise exception 'Tu usuario no tiene una sucursal activa.';
  end if;

  v_inicio := date_trunc('month', p_mes)::date;
  v_fin := (v_inicio + interval '1 month')::date;
  v_inicio_anterior := (v_inicio - interval '1 month')::date;

  return jsonb_build_object(
    'periodo', to_char(v_inicio, 'YYYY-MM'),
    'sucursal', (select jsonb_build_object('id', s.id, 'nombre', s.nombre) from sucursales s where s.id = v_sucursal_id),
    'facturas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id)
      from (
        select f.*, c.nombre as cliente,
          coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'), 0) as pagado,
          case when f.estado='Emitida' then greatest(f.total - coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'), 0), 0) else 0 end as saldo_pendiente
        from facturas f left join clientes c on c.id=f.cliente_id
        where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id
          and f.fecha >= v_inicio and f.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'pagos', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id)
      from (
        select p.*, f.numero_factura, c.nombre as cliente
        from factura_pagos p
        join facturas f on f.id=p.factura_id
        left join clientes c on c.id=f.cliente_id
        where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id
          and p.estado='Activo' and p.fecha >= v_inicio and p.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'entradas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id)
      from (
        select e.*, p.codigo as producto_codigo, p.nombre as producto,
          e.cantidad * e.precio_compra_historico as costo_total
        from entradas e join productos p on p.id=e.producto_id
        where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id
          and e.fecha >= v_inicio and e.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'salidas', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.fecha, x.id)
      from (
        select s.*, p.codigo as producto_codigo, p.nombre as producto
        from salidas s join productos p on p.id=s.producto_id
        where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id
          and s.fecha >= v_inicio and s.fecha < v_fin
      ) x
    ), '[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas', coalesce((select sum(f.total) from facturas f where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.estado='Emitida' and f.fecha >= v_inicio_anterior and f.fecha < v_inicio), 0),
      'compras', coalesce((select sum(e.cantidad * e.precio_compra_historico) from entradas e where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha >= v_inicio_anterior and e.fecha < v_inicio), 0)
    )
  );
end;
$$;

revoke all on function public.datos_financieros_mensuales(date) from public;
grant execute on function public.datos_financieros_mensuales(date) to authenticated;
