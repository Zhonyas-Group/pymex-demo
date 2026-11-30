/**
 * Catálogo de permisos granulares por módulo (Fase 1 SaaS: multi-tenant con
 * roles configurables). Fuente única usada por:
 *   - El selector de permisos al editar un empleado (MiembrosView.tsx).
 *   - El ocultamiento de navegación/acciones en las vistas (helper `puede`).
 *   - Las políticas RLS del lado del servidor (supabase/multiempresa_rls.sql),
 *     que usan las MISMAS claves de string (p. ej. 'productos.crear') — si se
 *     agrega una clave nueva aquí, hay que agregar también su política.
 *
 * `rol = 'dueño'` implica TODOS los permisos (no se listan explícitamente);
 * `permisos` solo se consulta para `rol = 'empleado'`.
 */

export interface PermisoDef {
  clave: string;
  etiqueta: string;
}

export interface ModuloPermisos {
  etiqueta: string;
  acciones: PermisoDef[];
}

export const CATALOGO_PERMISOS: Record<string, ModuloPermisos> = {
  productos: {
    etiqueta: 'Inventario',
    acciones: [
      { clave: 'productos.ver', etiqueta: 'Ver productos' },
      { clave: 'productos.crear', etiqueta: 'Crear productos' },
      { clave: 'productos.editar', etiqueta: 'Editar productos' },
      { clave: 'productos.eliminar', etiqueta: 'Eliminar productos' },
      { clave: 'costos.ver', etiqueta: 'Ver costos y márgenes' }
    ]
  },
  transferencias: {
    etiqueta: 'Transferencias entre sucursales',
    acciones: [
      { clave: 'transferencias.solicitar', etiqueta: 'Solicitar y cancelar transferencias' },
      { clave: 'transferencias.gestionar', etiqueta: 'Aprobar, despachar y recibir transferencias' }
    ]
  },
  entradas: {
    etiqueta: 'Entradas',
    acciones: [
      { clave: 'entradas.ver', etiqueta: 'Ver entradas' },
      { clave: 'entradas.crear', etiqueta: 'Registrar entradas' }
    ]
  },
  salidas: {
    etiqueta: 'Salidas',
    acciones: [
      { clave: 'salidas.ver', etiqueta: 'Ver salidas' },
      { clave: 'salidas.crear', etiqueta: 'Registrar salidas' }
    ]
  },
  cotizaciones: {
    etiqueta: 'Cotizaciones',
    acciones: [
      { clave: 'cotizaciones.ver', etiqueta: 'Ver cotizaciones' },
      { clave: 'cotizaciones.crear', etiqueta: 'Crear cotizaciones' },
      { clave: 'cotizaciones.editar', etiqueta: 'Editar cotizaciones pendientes' },
      { clave: 'cotizaciones.cambiar_estado', etiqueta: 'Aprobar / rechazar cotizaciones' },
      { clave: 'cotizaciones.eliminar', etiqueta: 'Eliminar cotizaciones' }
    ]
  },
  facturas: {
    etiqueta: 'Facturación',
    acciones: [
      { clave: 'facturas.ver', etiqueta: 'Ver facturas' },
      { clave: 'facturas.crear', etiqueta: 'Crear facturas' },
      { clave: 'facturas.anular', etiqueta: 'Anular facturas' },
      { clave: 'facturas.registrar_pago', etiqueta: 'Registrar pagos de facturas' },
      { clave: 'facturas.anular_pago', etiqueta: 'Anular pagos registrados' }
    ]
  },
  anticipos: {
    etiqueta: 'Anticipos',
    acciones: [
      { clave: 'anticipos.ver', etiqueta: 'Ver anticipos' },
      { clave: 'anticipos.registrar', etiqueta: 'Registrar anticipos' },
      { clave: 'anticipos.aplicar', etiqueta: 'Aplicar anticipos a facturas' },
      { clave: 'anticipos.anular', etiqueta: 'Anular anticipos' }
    ]
  },
  clientes: {
    etiqueta: 'Clientes',
    acciones: [
      { clave: 'clientes.ver', etiqueta: 'Ver clientes' },
      { clave: 'clientes.crear', etiqueta: 'Crear clientes' },
      { clave: 'clientes.editar', etiqueta: 'Editar clientes' },
      { clave: 'clientes.eliminar', etiqueta: 'Eliminar clientes' }
    ]
  },
  proveedores: {
    etiqueta: 'Proveedores',
    acciones: [
      { clave: 'proveedores.ver', etiqueta: 'Ver proveedores' },
      { clave: 'proveedores.crear', etiqueta: 'Crear proveedores' },
      { clave: 'proveedores.editar', etiqueta: 'Editar proveedores' },
      { clave: 'proveedores.eliminar', etiqueta: 'Eliminar proveedores' }
    ]
  },
  reportes: {
    etiqueta: 'Reportes',
    acciones: [
      { clave: 'reportes.ver', etiqueta: 'Ver reportes' },
      { clave: 'reportes.exportar', etiqueta: 'Exportar reportes a CSV' }
    ]
  },
  gastos: {
    etiqueta: 'Gastos operativos',
    acciones: [
      { clave: 'gastos.ver', etiqueta: 'Ver gastos' },
      { clave: 'gastos.crear', etiqueta: 'Registrar gastos' },
      { clave: 'gastos.anular', etiqueta: 'Anular gastos' }
    ]
  },
  caja: {
    etiqueta: 'Cierre de caja',
    acciones: [
      { clave: 'caja.ver', etiqueta: 'Ver cierres e historial de caja' },
      { clave: 'caja.abrir', etiqueta: 'Abrir la caja diaria' },
      { clave: 'caja.cerrar', etiqueta: 'Cerrar la caja diaria' },
      { clave: 'caja.aportes', etiqueta: 'Registrar aportes de caja' },
      { clave: 'caja.retiros', etiqueta: 'Registrar retiros de caja' }
    ]
  },
  miembros: {
    etiqueta: 'Miembros del equipo',
    acciones: [
      { clave: 'miembros.ver', etiqueta: 'Ver miembros' },
      { clave: 'miembros.gestionar', etiqueta: 'Gestionar permisos de miembros' }
    ]
  },
  empresa: {
    etiqueta: 'Configuración de la empresa',
    acciones: [{ clave: 'empresa.editar', etiqueta: 'Editar datos, logo y colores de la empresa' }]
  },
  catalogo: {
    etiqueta: 'Catálogo interno',
    acciones: [
      { clave: 'catalogo.usar', etiqueta: 'Usar el catálogo para crear cotizaciones' }
    ]
  },
  dashboard: {
    etiqueta: 'Dashboard',
    acciones: [
      { clave: 'dashboard.kpis', etiqueta: 'Ver métricas y KPIs del negocio (ventas, ganancias, stock)' }
    ]
  },
  citas: {
    etiqueta: 'Agenda / Citas',
    acciones: [
      { clave: 'citas.ver', etiqueta: 'Ver citas' },
      { clave: 'citas.crear', etiqueta: 'Crear citas' },
      { clave: 'citas.editar', etiqueta: 'Editar y cambiar estado de citas' },
      { clave: 'citas.eliminar', etiqueta: 'Eliminar citas' }
    ]
  }
};

/** true si `rol` es dueño (todos los permisos implícitos) o si `permisos`
 *  incluye la clave exacta. Mismo criterio que `tiene_permiso()` en SQL. */
export function tienePermiso(
  rol: 'dueño' | 'empleado' | null | undefined,
  permisos: string[] | undefined,
  clave: string
): boolean {
  if (rol === 'dueño') return true;
  return Boolean(permisos?.includes(clave));
}
