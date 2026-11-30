-- ============================================================================
-- Vitrina pública por slug de empresa (/{slug})
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de facturacion.sql, y de la versión actualizada de
-- reservas.sql (crear_cotizacion_publica cambia de firma ahí — ver ese
-- archivo). Es IDEMPOTENTE.
--
-- Reactiva el catálogo público (deshabilitado desde la Fase 1: con un solo
-- tenant reconocido por la app, una ruta pública mostraba el catálogo de
-- CUALQUIER empresa). Ahora cada empresa tiene su propia URL (/{slug}); el
-- aislamiento entre tenants queda así:
--   • RLS (abajo) solo deja ver a `anon` lo que es público en general:
--     empresas Activas, y productos Activos de empresas Activas — de
--     TODAS las empresas activas, no de una sola (RLS no sabe "qué slug
--     está viendo el visitante").
--   • El recorte a UNA empresa lo hace el FRONTEND: toda consulta pública
--     filtra explícitamente por el empresa_id resuelto del slug de la URL
--     (ver src/App.tsx / src/data.ts::getProductosPublicos). Si ese filtro
--     se omitiera, un visitante seguiría sin poder escribir nada de otra
--     empresa (RLS de escritura no cambia), pero sí vería el catálogo activo
--     de todas — por eso es importante no perder ese `.eq('empresa_id', ...)`
--     en ningún query nuevo que toque estas dos tablas desde el modo público.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Lectura pública de `empresas` (para resolver slug -> id/nombre/logo) y de
--    `productos` (catálogo). Solo para `anon` — nunca `authenticated`: un
--    empleado de otra empresa sigue viendo solo lo suyo por la política ya
--    existente (`tiene_permiso`), esta política nueva no se le aplica.
-- ----------------------------------------------------------------------------
drop policy if exists "empresas_select_publico" on empresas;
create policy "empresas_select_publico" on empresas for select to anon
  using (estado = 'Activa');

drop policy if exists "productos_select_publico" on productos;
create policy "productos_select_publico" on productos for select to anon
  using (
    estado = 'Activo'
    and exists (select 1 from empresas e where e.id = productos.empresa_id and e.estado = 'Activa')
  );


-- ----------------------------------------------------------------------------
-- 2) Disponibilidad por producto para la vitrina pública: misma lógica que
--    `stock_disponible_por_producto()` (reservas.sql), pero recibe la empresa
--    por parámetro en vez de `mi_empresa_id()` (que depende de `auth.uid()`,
--    nulo para un visitante sin sesión). Se mantiene aparte de la versión
--    autenticada a propósito, para no mezclar los dos modelos de confianza.
-- ----------------------------------------------------------------------------
create or replace function public.stock_disponible_por_producto_publico(p_empresa_id bigint)
returns table(producto_id bigint, reservado bigint, disponible bigint)
language sql
security definer
set search_path = public
stable
as $$
  select p.id as producto_id,
         coalesce(r.reservado, 0)::bigint as reservado,
         greatest(p.cantidad_disponible - coalesce(r.reservado, 0), 0)::bigint as disponible
  from productos p
  left join (
    select cd.producto_id, sum(cd.cantidad) as reservado
    from cotizacion_detalles cd
    join cotizaciones c on c.id = cd.cotizacion_id
    where c.estado = 'Pendiente'
    group by cd.producto_id
  ) r on r.producto_id = p.id
  where p.empresa_id = p_empresa_id
    and p.estado = 'Activo'
    and exists (select 1 from empresas e where e.id = p_empresa_id and e.estado = 'Activa');
$$;

revoke all on function public.stock_disponible_por_producto_publico(bigint) from public;
grant execute on function public.stock_disponible_por_producto_publico(bigint) to anon, authenticated;


-- ----------------------------------------------------------------------------
-- 3) Un slug no puede coincidir con una ruta reservada del panel (mismo
--    listado que src/utils/rutasReservadas.ts) — si coincidiera, esa empresa
--    se volvería inalcanzable (la ruta del panel siempre gana) y de paso
--    confundiría el guard de acceso de App.tsx. Defensa en profundidad además
--    de la validación en el formulario de SuperAdminView.
-- ----------------------------------------------------------------------------
alter table empresas drop constraint if exists empresas_slug_no_reservado;
alter table empresas add constraint empresas_slug_no_reservado
  check (slug <> all(array[
    'admin','dashboard','inventario','catalogo','entradas','salidas',
    'cotizaciones','facturas','caja','clientes','proveedores','reportes',
    'miembros','empresa','super','citas','sucursales'
  ]));
