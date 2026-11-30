-- Corrige los límites temporales del reporte por período.
--
-- Las fechas comerciales (facturas, pagos, inventario y gastos) son DATE y se
-- respetan tal como las registró el usuario. Los eventos que solo tienen un
-- instante de creación se agrupan por el día local de Santo Domingo, no por el
-- día UTC del servidor. El costo vendido tampoco puede usar una entrada que se
-- registró después de la salida cuando ambas comparten la misma fecha.

-- Las funciones históricas que generan movimientos físicos usan current_date.
-- Fijar la zona de la base evita que, desde las 20:00 locales, PostgreSQL los
-- registre con la fecha UTC del día siguiente. El SET cubre esta sesión de
-- migración y ALTER DATABASE deja el valor para todas las conexiones nuevas.
do $$
begin
  execute format(
    'alter database %I set timezone to %L',
    current_database(),
    'America/Santo_Domingo'
  );
end;
$$;
set timezone to 'America/Santo_Domingo';

create index if not exists idx_entradas_sucursal_producto_fecha_creado
  on public.entradas(sucursal_id, producto_id, fecha, creado_en);

create or replace function public.datos_actividad_periodo(p_desde date, p_hasta date)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id bigint;
  v_sucursal_id bigint;
  v_fin date;
  v_inicio_anterior date;
  v_inicio_instante timestamptz;
  v_fin_instante timestamptz;
begin
  v_empresa_id := public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id, 'reportes.ver') then raise exception 'No autorizado.'; end if;
  v_sucursal_id := public.mi_sucursal_id();
  if v_sucursal_id is null then raise exception 'Tu usuario no tiene una sucursal activa.'; end if;
  if p_desde is null or p_hasta is null or p_hasta < p_desde or p_hasta-p_desde > 365 then
    raise exception 'El período debe contener entre 1 y 366 días.';
  end if;
  v_fin := p_hasta + 1;
  v_inicio_anterior := p_desde - (p_hasta-p_desde+1);
  v_inicio_instante := p_desde::timestamp at time zone 'America/Santo_Domingo';
  v_fin_instante := v_fin::timestamp at time zone 'America/Santo_Domingo';

  return jsonb_build_object(
    'periodo', p_desde::text || '_' || p_hasta::text,
    'desde', p_desde,
    'hasta', p_hasta,
    'sucursal', (select jsonb_build_object('id',s.id,'nombre',s.nombre) from sucursales s where s.id=v_sucursal_id),
    'facturas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select f.*,c.nombre cliente,
        coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0) pagado,
        case when f.estado='Emitida' then greatest(f.total-coalesce((select sum(p.monto) from factura_pagos p where p.factura_id=f.id and p.estado='Activo'),0),0) else 0 end saldo_pendiente
      from facturas f left join clientes c on c.id=f.cliente_id
      where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.fecha>=p_desde and f.fecha<v_fin
    ) x),'[]'::jsonb),
    'pagos', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.id) from (
      select p.*,f.numero_factura,c.nombre cliente from factura_pagos p join facturas f on f.id=p.factura_id left join clientes c on c.id=f.cliente_id
      where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and p.estado='Activo' and p.fecha>=p_desde and p.fecha<v_fin
    ) x),'[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.creado_en,x.id) from (
      select e.*,p.codigo producto_codigo,p.nombre producto,e.cantidad*e.precio_compra_historico costo_total
      from entradas e join productos p on p.id=e.producto_id
      where e.empresa_id=v_empresa_id and e.sucursal_id=v_sucursal_id and e.fecha>=p_desde and e.fecha<v_fin
    ) x),'[]'::jsonb),
    'salidas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.creado_en,x.id) from (
      select s.*,p.codigo producto_codigo,p.nombre producto,
        case when s.motivo='Venta' then round(s.cantidad*coalesce((select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0) from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and (e.fecha<s.fecha or (e.fecha=s.fecha and e.creado_en<=s.creado_en)) and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),2) else 0 end costo_venta
      from salidas s join productos p on p.id=s.producto_id
      where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.fecha>=p_desde and s.fecha<v_fin
    ) x),'[]'::jsonb),
    'gastos', coalesce((select jsonb_agg(to_jsonb(g) order by g.fecha,g.creado_en,g.id) from gastos g where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.fecha>=p_desde and g.fecha<v_fin),'[]'::jsonb),
    'cotizaciones', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.creado_en,x.id) from (
      select c.*,cl.nombre cliente from cotizaciones c left join clientes cl on cl.id=c.cliente_id
      where c.empresa_id=v_empresa_id and c.sucursal_id=v_sucursal_id and c.fecha>=p_desde and c.fecha<v_fin
    ) x),'[]'::jsonb),
    'citas', coalesce((select jsonb_agg(to_jsonb(x) order by x.fecha,x.hora_inicio,x.id) from (
      select c.*,cl.nombre cliente,p.nombre servicio from citas c left join clientes cl on cl.id=c.cliente_id left join productos p on p.id=c.producto_id
      where c.empresa_id=v_empresa_id and c.sucursal_id=v_sucursal_id and c.fecha>=p_desde and c.fecha<v_fin
    ) x),'[]'::jsonb),
    'transferencias', coalesce((select jsonb_agg(to_jsonb(x) order by x.creado_en,x.id) from (
      select t.*,ss.nombre sucursal_solicitante,so.nombre sucursal_origen,
        (select jsonb_agg(jsonb_build_object('producto',p.nombre,'cantidad_solicitada',d.cantidad_solicitada,'cantidad_aprobada',d.cantidad_aprobada) order by d.id) from solicitud_transferencia_detalles d join productos p on p.id=d.producto_id where d.solicitud_id=t.id) detalles
      from solicitudes_transferencia t join sucursales ss on ss.id=t.sucursal_solicitante_id join sucursales so on so.id=t.sucursal_origen_id
      where t.empresa_id=v_empresa_id and (t.sucursal_solicitante_id=v_sucursal_id or t.sucursal_origen_id=v_sucursal_id) and t.creado_en>=v_inicio_instante and t.creado_en<v_fin_instante
    ) x),'[]'::jsonb),
    'clientes_nuevos', coalesce((select jsonb_agg(to_jsonb(c) order by c.creado_en,c.id) from clientes c where c.empresa_id=v_empresa_id and c.creado_en>=v_inicio_instante and c.creado_en<v_fin_instante),'[]'::jsonb),
    'productos_nuevos', coalesce((select jsonb_agg(to_jsonb(p) order by p.creado_en,p.id) from productos p where p.empresa_id=v_empresa_id and p.creado_en>=v_inicio_instante and p.creado_en<v_fin_instante),'[]'::jsonb),
    'anterior', jsonb_build_object(
      'ventas',coalesce((select sum(f.total) from facturas f where f.empresa_id=v_empresa_id and f.sucursal_id=v_sucursal_id and f.estado='Emitida' and f.fecha>=v_inicio_anterior and f.fecha<p_desde),0),
      'costo_ventas',coalesce((select sum(round(s.cantidad*coalesce((select sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0) from entradas e where e.producto_id=s.producto_id and e.sucursal_id=s.sucursal_id and (e.fecha<s.fecha or (e.fecha=s.fecha and e.creado_en<=s.creado_en)) and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'),0),2)) from salidas s where s.empresa_id=v_empresa_id and s.sucursal_id=v_sucursal_id and s.motivo='Venta' and s.fecha>=v_inicio_anterior and s.fecha<p_desde),0),
      'gastos',coalesce((select sum(g.monto) from gastos g where g.empresa_id=v_empresa_id and g.sucursal_id=v_sucursal_id and g.estado='Activo' and g.fecha>=v_inicio_anterior and g.fecha<p_desde),0)
    )
  );
end;
$$;

revoke all on function public.datos_actividad_periodo(date,date) from public;
grant execute on function public.datos_actividad_periodo(date,date) to authenticated;
