-- La nueva vista interna /caja no puede coincidir con el slug público de una empresa.

alter table public.empresas drop constraint if exists empresas_slug_no_reservado;
alter table public.empresas add constraint empresas_slug_no_reservado
  check (slug <> all(array[
    'admin','dashboard','inventario','catalogo','entradas','salidas',
    'cotizaciones','facturas','caja','clientes','proveedores','reportes',
    'miembros','empresa','super','citas','sucursales'
  ]));
