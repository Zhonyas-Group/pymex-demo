// Rutas del panel que un slug de empresa nunca puede pisar (si coincidiera, esa
// empresa quedaría inalcanzable vía /{slug} porque la ruta del panel siempre
// gana). Mismo listado que el `check` de supabase/vitrina_publica.sql — mantener
// ambos sincronizados.
export const RUTAS_RESERVADAS = [
  'admin', 'dashboard', 'inventario', 'catalogo', 'entradas', 'salidas',
  'cotizaciones', 'facturas', 'caja', 'clientes', 'proveedores', 'reportes',
  'miembros', 'empresa', 'super', 'citas', 'sucursales',
] as const;

export function esRutaReservada(slug: string): boolean {
  return (RUTAS_RESERVADAS as readonly string[]).includes(slug);
}
