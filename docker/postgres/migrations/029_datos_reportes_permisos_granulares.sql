-- Parchea datos_reportes() para verificar el permiso de cada módulo antes de
-- incluir su sección. Sin esto, cualquier usuario con reportes.ver puede llamar
-- GET /api/reportes/datos y recibir entradas (con costos), salidas, cotizaciones
-- y clientes aunque no tenga permiso individual sobre esos módulos.

create or replace function public.datos_reportes()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_empresa_id  bigint;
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
    'productos', case when public.tiene_permiso(v_empresa_id, 'productos.ver') then
      coalesce((
        select jsonb_agg(to_jsonb(x) order by x.id)
        from (
          select p.*,
            coalesce(i.cantidad, 0)::int as cantidad_disponible,
            p.cantidad_disponible::int   as cantidad_consolidada,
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
      ), '[]'::jsonb)
    else '[]'::jsonb end,

    'entradas', case when public.tiene_permiso(v_empresa_id, 'entradas.ver') then
      coalesce((
        select jsonb_agg(e order by e.id)
        from entradas e
        where e.empresa_id = v_empresa_id
          and e.sucursal_id = v_sucursal_id
      ), '[]'::jsonb)
    else '[]'::jsonb end,

    'salidas', case when public.tiene_permiso(v_empresa_id, 'salidas.ver') then
      coalesce((
        select jsonb_agg(s order by s.id)
        from salidas s
        where s.empresa_id = v_empresa_id
          and s.sucursal_id = v_sucursal_id
      ), '[]'::jsonb)
    else '[]'::jsonb end,

    'cotizaciones', case when public.tiene_permiso(v_empresa_id, 'cotizaciones.ver') then
      coalesce((
        select jsonb_agg(c order by c.id)
        from cotizaciones c
        where c.empresa_id = v_empresa_id
          and c.sucursal_id = v_sucursal_id
      ), '[]'::jsonb)
    else '[]'::jsonb end,

    'clientes', case when public.tiene_permiso(v_empresa_id, 'clientes.ver') then
      coalesce((
        select jsonb_agg(c order by lower(c.apellidos), lower(c.nombres), c.id)
        from clientes c
        where c.empresa_id = v_empresa_id
      ), '[]'::jsonb)
    else '[]'::jsonb end
  );
end;
$$;

revoke all on function public.datos_reportes() from public;
grant execute on function public.datos_reportes() to authenticated;
