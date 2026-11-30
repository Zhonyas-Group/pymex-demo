-- Alinea el acceso de Sucursales con las funciones disponibles en la vista.
-- Los permisos de transferencia pueden consultar el catálogo, las sucursales
-- y sus existencias sin otorgar permisos de edición del inventario.

drop policy if exists sucursales_lectura_funcional on public.sucursales;
create policy sucursales_lectura_funcional on public.sucursales for select to authenticated
  using (
    public.tiene_permiso(empresa_id, 'transferencias.solicitar')
    or public.tiene_permiso(empresa_id, 'transferencias.gestionar')
    or public.tiene_permiso(empresa_id, 'miembros.gestionar')
    or public.tiene_permiso(empresa_id, 'empresa.editar')
  );

-- La política histórica permitía insertar con empresa.editar, pero para
-- actualizar también exigía implícitamente productos.ver en USING.
drop policy if exists sucursales_actualizacion_empresa on public.sucursales;
create policy sucursales_actualizacion_empresa on public.sucursales for update to authenticated
  using (public.tiene_permiso(empresa_id, 'empresa.editar'))
  with check (public.tiene_permiso(empresa_id, 'empresa.editar'));

drop policy if exists productos_lectura_transferencias on public.productos;
create policy productos_lectura_transferencias on public.productos for select to authenticated
  using (
    public.tiene_permiso(empresa_id, 'transferencias.solicitar')
    or public.tiene_permiso(empresa_id, 'transferencias.gestionar')
  );

drop policy if exists inventario_sucursal_lectura_transferencias on public.inventario_sucursal;
create policy inventario_sucursal_lectura_transferencias on public.inventario_sucursal for select to authenticated
  using (exists (
    select 1
      from public.sucursales s
     where s.id = sucursal_id
       and (
         public.tiene_permiso(s.empresa_id, 'transferencias.solicitar')
         or public.tiene_permiso(s.empresa_id, 'transferencias.gestionar')
       )
  ));
