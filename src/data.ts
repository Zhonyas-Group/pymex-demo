/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Producto, Proveedor, Cliente, Entrada, Salida, Cotizacion, CotizacionDetalle, EstadoCotizacion,
  Empresa, EmpresaMiembro, PerfilUsuario, TemaEmpresa, DatosEmpresa, Factura, FacturaDetalle, FacturaPago, Cita, EstadoCita, UsuarioPlataforma, RegistroAuditoria,
  SoporteAcceso, SolicitudDatos, TipoSolicitudDatos, EstadoSolicitudDatos,
  Sucursal, SolicitudTransferencia, ResumenFinancieroMensual, CategoriaGasto, MetodoPagoGasto,
  CierreCaja, TipoMovimientoCaja, Anticipo
} from './types';
import { authClient, getAccessToken } from './authClient';

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

// ============================================================================
// Normalizadores: el servidor puede devolver columnas numéricas (numeric/bigint
// de Postgres) como string. Estos helpers garantizan que la app siempre reciba
// números, para que operaciones como `.toFixed()` no fallen.
// ============================================================================
const n = (v: unknown): number => Number(v ?? 0);

/**
 * Devuelve el mensaje de un error de la API si es uno de nuestros mensajes de
 * negocio en español (stock insuficiente, obligatorios, etc. — vienen de un
 * RAISE EXCEPTION de una función SQL, reenviados tal cual por server/); si no,
 * un texto genérico para no exponer detalles técnicos al usuario.
 */
function mensajeError(error: { message?: string; code?: string } | null, generico: string): string {
  const m = error?.message ?? '';
  if (error?.code === 'P0001') return m || generico;
  if (/stock|disponible|obligatori|al menos un|no existe|no est[áa]n disponibles|definitiva|cliente|factura|autorizado/i.test(m)) return m;
  return generico;
}

interface ApiError {
  message: string;
  code?: string;
}

/**
 * fetch() contra el servidor propio (server/), con la misma forma {data, error}
 * que supabase-js — así cada método de abajo se porta casi sin cambios de forma,
 * solo cambia de dónde viene el dato.
 */
async function apiCall<T = any>(
  path: string,
  opts: { method?: string; body?: unknown; auth?: boolean } = {}
): Promise<{ data: T | null; error: ApiError | null }> {
  const { method = 'GET', body, auth = true } = opts;
  if (!API_URL) {
    return { data: null, error: { message: 'La API no está configurada. Falta VITE_API_URL.' } };
  }
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getAccessToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const sucursalId = localStorage.getItem('pymex_sucursal_id');
    if (sucursalId) headers['X-Sucursal-Id'] = sucursalId;
  }
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const parsed = text ? JSON.parse(text) : null;
    if (!res.ok) {
      if (auth && res.status === 401 && ['no_token', 'invalid_token', 'session_revoked', 'session_max_age'].includes(parsed?.error?.code)) {
        const mensaje = parsed?.error?.message
          ?? (parsed?.error?.code === 'session_revoked'
            ? 'La sesión fue cerrada. Inicia sesión nuevamente.'
            : 'Tu sesión venció. Inicia sesión nuevamente.');
        await authClient.signOut(mensaje);
      }
      return { data: null, error: parsed?.error ?? { message: 'Error de red.' } };
    }
    return { data: parsed as T, error: null };
  } catch (err) {
    return { data: null, error: { message: (err as Error).message || 'Error de red.' } };
  }
}

/** Como apiCall(), pero lanza en vez de devolver `error` (para los métodos que ya hacían `throw error`). */
async function apiThrow<T = any>(path: string, opts?: { method?: string; body?: unknown; auth?: boolean }): Promise<T> {
  const { data, error } = await apiCall<T>(path, opts);
  if (error) throw error;
  return data as T;
}

const mapProducto = (r: any): Producto => ({
  ...r,
  id: n(r.id),
  precio_venta: n(r.precio_venta),
  costo_estimado: n(r.costo_estimado),
  cantidad_disponible: n(r.cantidad_disponible),
  stock_minimo: n(r.stock_minimo),
  empresa_id: n(r.empresa_id),
  categoria: r.categoria ?? undefined,
  imagen_url: r.imagen_url ?? undefined,
  descripcion: r.descripcion ?? undefined,
  stock_reservado: r.stock_reservado != null ? n(r.stock_reservado) : undefined,
  stock_disponible: r.stock_disponible != null ? n(r.stock_disponible) : 0
});

const mapEntrada = (r: any): Entrada => ({
  ...r,
  id: n(r.id),
  producto_id: n(r.producto_id),
  empresa_id: n(r.empresa_id),
  // Solo presente en entradas antiguas; las nuevas se guardan sin proveedor.
  proveedor_id: r.proveedor_id == null ? undefined : n(r.proveedor_id),
  cantidad: n(r.cantidad),
  precio_compra_historico: n(r.precio_compra_historico),
  observaciones: r.observaciones ?? undefined
});

const mapSalida = (r: any): Salida => ({
  ...r,
  id: n(r.id),
  producto_id: n(r.producto_id),
  empresa_id: n(r.empresa_id),
  cantidad: n(r.cantidad),
  observaciones: r.observaciones ?? undefined
});

const mapCotizacion = (r: any): Cotizacion => ({
  ...r,
  id: n(r.id),
  cliente_id: n(r.cliente_id),
  empresa_id: n(r.empresa_id),
  subtotal: n(r.subtotal),
  aplica_itbis: r.aplica_itbis === true,
  itbis: n(r.itbis),
  total: n(r.total),
  observaciones: r.observaciones ?? undefined
});

const mapDetalle = (r: any): CotizacionDetalle => ({
  ...r,
  id: n(r.id),
  cotizacion_id: n(r.cotizacion_id),
  producto_id: n(r.producto_id),
  empresa_id: n(r.empresa_id),
  cantidad: n(r.cantidad),
  precio_unitario_historico: n(r.precio_unitario_historico),
  costo_unitario_historico: n(r.costo_unitario_historico),
  subtotal_linea: n(r.subtotal_linea),
  nombre_historico: String(r.nombre_historico ?? ''),
  descripcion_linea: r.descripcion_linea ?? null
});

const mapFactura = (r: any): Factura => ({
  ...r,
  id: n(r.id),
  cliente_id: n(r.cliente_id),
  cotizacion_id: r.cotizacion_id == null ? null : n(r.cotizacion_id),
  empresa_id: n(r.empresa_id),
  subtotal: n(r.subtotal),
  aplica_itbis: r.aplica_itbis === true,
  itbis: n(r.itbis),
  total: n(r.total),
  observaciones: r.observaciones ?? undefined,
  pagado: r.pagado != null ? n(r.pagado) : 0,
  saldo_pendiente: r.saldo_pendiente != null ? n(r.saldo_pendiente) : n(r.total)
});

const mapFacturaDetalle = (r: any): FacturaDetalle => ({
  ...r,
  id: n(r.id),
  factura_id: n(r.factura_id),
  producto_id: n(r.producto_id),
  empresa_id: n(r.empresa_id),
  cantidad: n(r.cantidad),
  precio_unitario_historico: n(r.precio_unitario_historico),
  costo_unitario_historico: n(r.costo_unitario_historico),
  subtotal_linea: n(r.subtotal_linea),
  nombre_historico: String(r.nombre_historico ?? ''),
  descripcion_linea: r.descripcion_linea ?? null
});

const mapFacturaPago = (r: any): FacturaPago => ({
  ...r,
  id: n(r.id),
  factura_id: n(r.factura_id),
  empresa_id: n(r.empresa_id),
  monto: n(r.monto),
  observaciones: r.observaciones ?? undefined
});

const mapAnticipo = (r: any): Anticipo => ({
  ...r,
  id: n(r.id), empresa_id: n(r.empresa_id), sucursal_id: n(r.sucursal_id), cliente_id: n(r.cliente_id),
  cotizacion_id: r.cotizacion_id == null ? null : n(r.cotizacion_id), cita_id: r.cita_id == null ? null : n(r.cita_id),
  monto: n(r.monto), monto_aplicado: n(r.monto_aplicado), monto_disponible: n(r.monto_disponible),
  aplicaciones: (r.aplicaciones ?? []).map((a: any) => ({ factura_id: n(a.factura_id), monto: n(a.monto) })),
});

const mapCita = (r: any): Cita => ({
  ...r,
  id: n(r.id),
  cliente_id: r.cliente_id != null ? n(r.cliente_id) : null,
  producto_id: r.producto_id != null ? n(r.producto_id) : null,
  empresa_id: n(r.empresa_id),
  responsable: r.responsable || 'Agenda general',
  recordatorio_minutos: n(r.recordatorio_minutos ?? 60),
  observaciones: r.observaciones ?? undefined
});

const mapCierreCaja = (r: any): CierreCaja => ({
  ...r,
  id: n(r.id),
  empresa_id: n(r.empresa_id),
  sucursal_id: n(r.sucursal_id),
  saldo_inicial_esperado: n(r.saldo_inicial_esperado),
  saldo_inicial_contado: n(r.saldo_inicial_contado),
  diferencia_apertura: n(r.diferencia_apertura),
  cobros_efectivo: n(r.cobros_efectivo),
  gastos_efectivo: n(r.gastos_efectivo),
  aportes: n(r.aportes),
  retiros: n(r.retiros),
  efectivo_esperado_actual: n(r.efectivo_esperado_actual),
  efectivo_esperado_cierre: r.efectivo_esperado_cierre == null ? null : n(r.efectivo_esperado_cierre),
  efectivo_contado_cierre: r.efectivo_contado_cierre == null ? null : n(r.efectivo_contado_cierre),
  diferencia_cierre: r.diferencia_cierre == null ? null : n(r.diferencia_cierre),
  retiro_cierre: n(r.retiro_cierre),
  saldo_final: r.saldo_final == null ? null : n(r.saldo_final),
  requiere_revision: Boolean(r.requiere_revision),
  movimientos: (r.movimientos ?? []).map((m: any) => ({ ...m, id: n(m.id), monto: n(m.monto) })),
});

export const StorageManager = {
  // ==========================================================================
  // PERFIL / SESIÓN
  // ==========================================================================
  /**
   * Perfil derivado de la sesión actual: empresa (si el usuario pertenece a
   * una, vía `empresa_miembros`), rol, permisos, y si es super-administrador
   * de la plataforma (`super_administradores`). Resuelto server-side
   * (GET /api/perfil) a partir del JWT — RLS ya restringe ambas tablas a "mi
   * propia fila", así que no hace falta filtrar por empresa.
   */
  async getMiPerfil(): Promise<PerfilUsuario> {
    let perfil: PerfilUsuario;
    try {
      perfil = await apiThrow<PerfilUsuario>('/api/perfil');
    } catch (err) {
      // Si una sucursal fue desactivada/eliminada mientras estaba guardada en
      // este navegador, recupera automáticamente la predeterminada del usuario.
      if (!localStorage.getItem('pymex_sucursal_id')) throw err;
      localStorage.removeItem('pymex_sucursal_id');
      perfil = await apiThrow<PerfilUsuario>('/api/perfil');
    }
    if (perfil.sucursalActivaId && !localStorage.getItem('pymex_sucursal_id')) {
      localStorage.setItem('pymex_sucursal_id', String(perfil.sucursalActivaId));
    }
    return perfil;
  },

  setSucursalActiva(sucursalId: number): void {
    localStorage.setItem('pymex_sucursal_id', String(sucursalId));
  },

  async getSucursales(): Promise<Sucursal[]> {
    const data = await apiThrow<any[]>('/api/sucursales');
    return (data ?? []).map(s => ({ ...s, id: n(s.id), empresa_id: n(s.empresa_id) })) as Sucursal[];
  },

  async crearSucursal(payload: { nombre: string; codigo?: string; direccion?: string; telefono?: string }): Promise<Sucursal> {
    const s = await apiThrow<any>('/api/sucursales', { method: 'POST', body: payload });
    return { ...s, id: n(s.id), empresa_id: n(s.empresa_id) } as Sucursal;
  },

  async actualizarSucursal(id: number, payload: { nombre: string; direccion?: string; telefono?: string; estado: 'Activa' | 'Inactiva' }): Promise<void> {
    await apiThrow(`/api/sucursales/${id}`, { method: 'PUT', body: payload });
  },

  async asignarSucursalesMiembro(miembroId: number, sucursalIds: number[], predeterminadaId: number): Promise<void> {
    await apiThrow(`/api/miembros/${miembroId}/sucursales`, { method: 'PUT', body: { sucursalIds, predeterminadaId } });
  },

  async getDisponibilidadSucursales(productoId: number): Promise<Array<{ sucursal_id: number; nombre: string; fisico: number; disponible: number }>> {
    const data = await apiThrow<any[]>(`/api/productos/${productoId}/disponibilidad-sucursales`);
    return (data ?? []).map(x => ({ ...x, sucursal_id: n(x.sucursal_id), fisico: n(x.fisico), disponible: n(x.disponible) }));
  },

  async getTransferencias(): Promise<SolicitudTransferencia[]> {
    const data = await apiThrow<any[]>('/api/transferencias');
    return (data ?? []).map(t => ({ ...t, id: n(t.id), empresa_id: n(t.empresa_id), sucursal_solicitante_id: n(t.sucursal_solicitante_id), sucursal_origen_id: n(t.sucursal_origen_id), detalles: (t.detalles ?? []).map((d: any) => ({ ...d, id: n(d.id), producto_id: n(d.producto_id), cantidad_solicitada: n(d.cantidad_solicitada), cantidad_aprobada: n(d.cantidad_aprobada) })) })) as SolicitudTransferencia[];
  },

  async solicitarTransferencia(payload: { sucursalOrigenId: number; items: Array<{ producto_id: number; cantidad: number }>; observaciones?: string; enviar?: boolean }): Promise<SolicitudTransferencia> {
    return await apiThrow<SolicitudTransferencia>('/api/transferencias', { method: 'POST', body: payload });
  },

  async actualizarSolicitudTransferencia(id: number, payload: { sucursalOrigenId: number; items: Array<{ producto_id: number; cantidad: number }>; observaciones?: string; enviar?: boolean }): Promise<void> {
    await apiThrow(`/api/transferencias/${id}`, { method: 'PUT', body: payload });
  },

  async cambiarEstadoTransferencia(id: number, accion: 'aprobar' | 'rechazar' | 'despachar' | 'recibir' | 'cancelar', extra: Record<string, unknown> = {}): Promise<void> {
    await apiThrow(`/api/transferencias/${id}/estado`, { method: 'PUT', body: { accion, ...extra } });
  },

  async actualizarLogoEmpresa(empresaId: number, logoUrl: string | null): Promise<void> {
    await apiThrow(`/api/empresas/${empresaId}/logo`, { method: 'PUT', body: { logoUrl } });
  },

  async actualizarTemaEmpresa(empresaId: number, tema: TemaEmpresa | null): Promise<void> {
    await apiThrow(`/api/empresas/${empresaId}/tema`, { method: 'PUT', body: { tema } });
  },

  async actualizarDatosEmpresa(empresaId: number, payload: DatosEmpresa): Promise<void> {
    await apiThrow(`/api/empresas/${empresaId}/datos`, { method: 'PUT', body: payload });
  },

  // ==========================================================================
  // LECTURA
  // ==========================================================================
  async getProviders(): Promise<Proveedor[]> {
    const data = await apiThrow<any[]>('/api/proveedores');
    return (data ?? []).map(r => ({
      ...r, id: n(r.id), empresa_id: n(r.empresa_id),
      correo: r.correo ?? undefined, direccion: r.direccion ?? undefined
    })) as Proveedor[];
  },

  async getClients(): Promise<Cliente[]> {
    const data = await apiThrow<any[]>('/api/clientes');
    return (data ?? []).map(r => ({
      ...r, id: n(r.id), empresa_id: n(r.empresa_id),
      rnc: r.rnc ?? undefined, persona_contacto: r.persona_contacto ?? undefined,
      correo: r.correo ?? undefined, direccion: r.direccion ?? undefined
    })) as Cliente[];
  },
  async getProductos(): Promise<Producto[]> {
    const data = await apiThrow<any[]>('/api/productos');
    return (data ?? []).map(mapProducto);
  },
  /**
   * Resuelve una empresa por su slug de URL (vitrina pública, `/{slug}`).
   * Alcanzable sin sesión gracias a `empresas_select_publico`
   * (supabase/vitrina_publica.sql); devuelve `null` si el slug no existe o la
   * empresa no está Activa.
   */
  async getEmpresaPorSlug(slug: string): Promise<Empresa | null> {
    return apiThrow<Empresa | null>(`/api/empresas/by-slug/${encodeURIComponent(slug)}`, { auth: false });
  },
  /**
   * Catálogo público de UNA empresa (vitrina por slug, visitante sin sesión).
   * El filtro por `empresa_id` lo hace el servidor — es lo que evita mezclar
   * el catálogo de otras empresas activas (ver nota en supabase/vitrina_publica.sql).
   */
  async getProductosPublicos(empresaId: number): Promise<Producto[]> {
    const data = await apiThrow<any[]>(`/api/productos/publicos/${empresaId}`, { auth: false });
    return (data ?? []).map(mapProducto);
  },
  async getEntradas(): Promise<Entrada[]> {
    const data = await apiThrow<any[]>('/api/entradas');
    return (data ?? []).map(mapEntrada);
  },
  async getSalidas(): Promise<Salida[]> {
    const data = await apiThrow<any[]>('/api/salidas');
    return (data ?? []).map(mapSalida);
  },
  async getCotizaciones(): Promise<Cotizacion[]> {
    const data = await apiThrow<any[]>('/api/cotizaciones');
    return (data ?? []).map(mapCotizacion);
  },
  async getCotizacionDetalles(): Promise<CotizacionDetalle[]> {
    const data = await apiThrow<any[]>('/api/cotizacion-detalles');
    return (data ?? []).map(mapDetalle);
  },
  async getFacturas(): Promise<Factura[]> {
    const data = await apiThrow<any[]>('/api/facturas');
    return (data ?? []).map(mapFactura);
  },
  async getFacturaDetalles(): Promise<FacturaDetalle[]> {
    const data = await apiThrow<any[]>('/api/factura-detalles');
    return (data ?? []).map(mapFacturaDetalle);
  },
  async getFacturaPagos(): Promise<FacturaPago[]> {
    const data = await apiThrow<any[]>('/api/factura-pagos');
    return (data ?? []).map(mapFacturaPago);
  },
  async getAnticipos(): Promise<Anticipo[]> {
    const data = await apiThrow<any[]>('/api/anticipos');
    return (data ?? []).map(mapAnticipo);
  },
  async getCitas(): Promise<Cita[]> {
    const data = await apiThrow<any[]>('/api/citas');
    return (data ?? []).map(mapCita);
  },

  async getDatosReportes(): Promise<{
    productos: Producto[];
    entradas: Entrada[];
    salidas: Salida[];
    cotizaciones: Cotizacion[];
    clientes: Cliente[];
  }> {
    const data = await apiThrow<any>('/api/reportes/datos');
    return {
      productos: (data?.productos ?? []).map(mapProducto),
      entradas: (data?.entradas ?? []).map(mapEntrada),
      salidas: (data?.salidas ?? []).map(mapSalida),
      cotizaciones: (data?.cotizaciones ?? []).map(mapCotizacion),
      clientes: (data?.clientes ?? []).map((r: any) => ({
        ...r, id: n(r.id), empresa_id: n(r.empresa_id),
        correo: r.correo ?? undefined, direccion: r.direccion ?? undefined,
      })) as Cliente[],
    };
  },

  async getResumenFinancieroMensual(mes: string): Promise<ResumenFinancieroMensual> {
    return apiThrow<ResumenFinancieroMensual>(`/api/reportes/mensual?mes=${encodeURIComponent(mes)}`);
  },

  async getReporteActividadPeriodo(desde: string, hasta: string): Promise<ResumenFinancieroMensual> {
    return apiThrow<ResumenFinancieroMensual>(`/api/reportes/periodo?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`);
  },

  async descargarResumenFinancieroMensual(mes: string): Promise<void> {
    if (!API_URL) throw new Error('La API no está configurada.');
    const token = getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const sucursalId = localStorage.getItem('pymex_sucursal_id');
    if (sucursalId) headers['X-Sucursal-Id'] = sucursalId;
    const respuesta = await fetch(`${API_URL}/api/reportes/mensual/exportacion?mes=${encodeURIComponent(mes)}`, { headers });
    if (!respuesta.ok) {
      const error = await respuesta.json().catch(() => null);
      throw new Error(error?.error?.message ?? 'No se pudo exportar el resumen mensual.');
    }
    const blob = await respuesta.blob();
    const disposicion = respuesta.headers.get('Content-Disposition') ?? '';
    const nombre = /filename="([^"]+)"/.exec(disposicion)?.[1] ?? `pymex-resumen-${mes}.xlsx`;
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();
    URL.revokeObjectURL(url);
  },

  async descargarReporteActividadPeriodo(desde: string, hasta: string): Promise<void> {
    if (!API_URL) throw new Error('La API no está configurada.');
    const token = getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const sucursalId = localStorage.getItem('pymex_sucursal_id');
    if (sucursalId) headers['X-Sucursal-Id'] = sucursalId;
    const respuesta = await fetch(`${API_URL}/api/reportes/periodo/exportacion?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`, { headers });
    if (!respuesta.ok) {
      const error = await respuesta.json().catch(() => null);
      throw new Error(error?.error?.message ?? 'No se pudo exportar el reporte del período.');
    }
    const blob = await respuesta.blob();
    const disposicion = respuesta.headers.get('Content-Disposition') ?? '';
    const nombre = /filename="([^"]+)"/.exec(disposicion)?.[1] ?? `pymex-reporte-${desde}-a-${hasta}.xlsx`;
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url; enlace.download = nombre; enlace.click(); URL.revokeObjectURL(url);
  },

  async registrarGasto(payload: { fecha: string; categoria: CategoriaGasto; concepto: string; monto: number; metodoPago: MetodoPagoGasto; observaciones?: string }): Promise<void> {
    await apiThrow('/api/gastos', { method: 'POST', body: payload });
  },

  async anularGasto(id: number): Promise<void> {
    await apiThrow(`/api/gastos/${id}/anular`, { method: 'PUT' });
  },

  async getCierresCaja(desde: string, hasta: string): Promise<CierreCaja[]> {
    const rows = await apiThrow<any[]>(`/api/caja?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`);
    return rows.map(mapCierreCaja);
  },

  async getAperturaCajaSugerida(fecha: string): Promise<{ fecha_anterior: string | null; saldo_sugerido: number }> {
    const data = await apiThrow<any>(`/api/caja/apertura-sugerida?fecha=${encodeURIComponent(fecha)}`);
    return { fecha_anterior: data.fecha_anterior ?? null, saldo_sugerido: n(data.saldo_sugerido) };
  },

  async abrirCaja(payload: { fecha: string; saldoInicial: number; observaciones?: string }): Promise<CierreCaja> {
    return mapCierreCaja(await apiThrow('/api/caja/apertura', { method: 'POST', body: payload }));
  },

  async registrarMovimientoCaja(id: number, payload: { tipo: TipoMovimientoCaja; monto: number; concepto: string }): Promise<void> {
    await apiThrow(`/api/caja/${id}/movimientos`, { method: 'POST', body: payload });
  },

  async cerrarCaja(id: number, payload: { efectivoContado: number; retiroDueno?: number; observaciones?: string }): Promise<CierreCaja> {
    return mapCierreCaja(await apiThrow(`/api/caja/${id}/cierre`, { method: 'POST', body: payload }));
  },

  async corregirCierreCaja(id: number, payload: { saldoInicial: number; efectivoContado: number; retiroDueno: number; motivo: string }): Promise<CierreCaja> {
    return mapCierreCaja(await apiThrow(`/api/caja/${id}/correccion`, { method: 'PUT', body: payload }));
  },

  // ===========================================================================
  // ESCRITURA — PROVEEDORES
  // ==========================================================================
  async saveProvider(prov: Omit<Proveedor, 'id' | 'creado_en' | 'empresa_id'>): Promise<Proveedor> {
    const data = await apiThrow<any>('/api/proveedores', {
      method: 'POST',
      body: { nombre: prov.nombre, empresa: prov.empresa, telefono: prov.telefono, correo: prov.correo ?? null, direccion: prov.direccion ?? null }
    });
    return { ...data, id: n(data.id), empresa_id: n(data.empresa_id), correo: data.correo ?? undefined, direccion: data.direccion ?? undefined } as Proveedor;
  },
  async updateProvider(prov: Proveedor): Promise<void> {
    await apiThrow(`/api/proveedores/${prov.id}`, {
      method: 'PUT',
      body: { nombre: prov.nombre, empresa: prov.empresa, telefono: prov.telefono, correo: prov.correo ?? null, direccion: prov.direccion ?? null }
    });
  },
  async deleteProvider(id: number): Promise<boolean> {
    const { data, error } = await apiCall<{ ok: boolean }>(`/api/proveedores/${id}`, { method: 'DELETE' });
    if (error) return false;
    return Boolean(data?.ok);
  },

  // ==========================================================================
  // ESCRITURA — CLIENTES
  // ==========================================================================
  async saveClient(cli: Omit<Cliente, 'id' | 'creado_en' | 'empresa_id'>): Promise<Cliente> {
    const data = await apiThrow<any>('/api/clientes', {
      method: 'POST',
      body: { nombre: cli.nombre, rnc: cli.rnc ?? null, personaContacto: cli.persona_contacto ?? null, telefono: cli.telefono, correo: cli.correo ?? null, direccion: cli.direccion ?? null }
    });
    return { ...data, id: n(data.id), empresa_id: n(data.empresa_id), rnc: data.rnc ?? undefined, persona_contacto: data.persona_contacto ?? undefined, correo: data.correo ?? undefined, direccion: data.direccion ?? undefined } as Cliente;
  },
  async updateClient(cli: Cliente): Promise<void> {
    await apiThrow(`/api/clientes/${cli.id}`, {
      method: 'PUT',
      body: { nombre: cli.nombre, rnc: cli.rnc ?? null, personaContacto: cli.persona_contacto ?? null, telefono: cli.telefono, correo: cli.correo ?? null, direccion: cli.direccion ?? null }
    });
  },
  async deleteClient(id: number): Promise<{ ok: boolean; error?: string; aviso?: string }> {
    const { data, error } = await apiCall<{ ok: boolean; error?: string; aviso?: string }>(`/api/clientes/${id}`, { method: 'DELETE' });
    if (error) return { ok: false, error: String(error.message ?? error) };
    if (!data?.ok) return { ok: false, error: data?.error };
    return { ok: true, aviso: data?.aviso };
  },

  // ==========================================================================
  // ESCRITURA — CITAS
  // ==========================================================================
  async saveCita(cita: Omit<Cita, 'id' | 'creado_en' | 'empresa_id' | 'sucursal_id'>): Promise<Cita> {
    const data = await apiThrow<any>('/api/citas', {
      method: 'POST',
      body: {
        cliente_id: cita.cliente_id ?? null,
        producto_id: cita.producto_id ?? null,
        titulo: cita.titulo,
        fecha: cita.fecha,
        hora_inicio: cita.hora_inicio,
        hora_fin: cita.hora_fin,
        responsable: cita.responsable,
        recordatorio_minutos: cita.recordatorio_minutos,
        estado: cita.estado,
        observaciones: cita.observaciones ?? null
      }
    });
    return mapCita(data);
  },
  async updateCita(cita: Cita): Promise<void> {
    await apiThrow(`/api/citas/${cita.id}`, {
      method: 'PUT',
      body: {
        cliente_id: cita.cliente_id ?? null,
        producto_id: cita.producto_id ?? null,
        titulo: cita.titulo,
        fecha: cita.fecha,
        hora_inicio: cita.hora_inicio,
        hora_fin: cita.hora_fin,
        responsable: cita.responsable,
        recordatorio_minutos: cita.recordatorio_minutos,
        estado: cita.estado,
        observaciones: cita.observaciones ?? null
      }
    });
  },
  async updateEstadoCita(id: number, estado: EstadoCita): Promise<void> {
    await apiThrow(`/api/citas/${id}/estado`, { method: 'PUT', body: { estado } });
  },
  async deleteCita(id: number): Promise<boolean> {
    const { error } = await apiCall(`/api/citas/${id}`, { method: 'DELETE' });
    return !error;
  },

  // ==========================================================================
  // ESCRITURA — PRODUCTOS (Inventario)
  // ==========================================================================
  // `codigo` y `empresa_id` no viajan en el insert: los asignan los triggers
  // `trg_10_productos_asignar_codigo` / `trg_00_productos_asignar_empresa`.
  // `tipo` sí viaja (decide el prefijo del código: P- o S-, ver
  // supabase/tipos_producto.sql) pero es inmutable después de creado, igual
  // que `codigo` — por eso no aparece en updateProduct.
  async saveProduct(prod: Omit<Producto, 'id' | 'codigo' | 'cantidad_disponible' | 'actualizado_en' | 'empresa_id'>): Promise<Producto> {
    const data = await apiThrow<any>('/api/productos', {
      method: 'POST',
      body: {
        tipo: prod.tipo,
        nombre: prod.nombre,
        categoria: prod.categoria ?? null,
        precio_venta: prod.precio_venta,
        costo_estimado: prod.tipo === 'Servicio' ? prod.costo_estimado : 0,
        stock_minimo: prod.tipo === 'Servicio' ? 0 : prod.stock_minimo,
        estado: prod.estado,
        imagen_url: prod.imagen_url ?? null,
        descripcion: prod.descripcion ?? null
      }
    });
    return mapProducto(data);
  },
  async addOrRestoreGeneralService(): Promise<Producto> {
    const data = await apiThrow<any>('/api/productos/servicio-general', { method: 'POST' });
    return mapProducto(data);
  },
  /**
   * Alta masiva desde CSV (InventarioView). Cada fila pasa por el mismo
   * insert que saveProduct — el servidor devuelve éxito PARCIAL (una fila con
   * un problema no tumba las demás, ver server/routes/data.ts).
   */
  async importarProductos(items: Array<{
    tipo: 'Producto' | 'Servicio';
    nombre: string;
    categoria?: string;
    precio_venta: number;
    costo_estimado?: number;
    stock_minimo?: number;
    estado: 'Activo' | 'Inactivo';
    descripcion?: string;
  }>): Promise<{ resultados: Array<{ fila: number; ok: boolean; error?: string }> }> {
    return apiThrow('/api/productos/importar', { method: 'POST', body: { items } });
  },
  // `codigo`/`tipo` no viajan en el update: son inmutables y la base de datos rechaza el cambio.
  async updateProduct(prod: Producto): Promise<void> {
    await apiThrow(`/api/productos/${prod.id}`, {
      method: 'PUT',
      body: {
        nombre: prod.nombre,
        categoria: prod.categoria ?? null,
        precio_venta: prod.precio_venta,
        costo_estimado: prod.tipo === 'Servicio' ? prod.costo_estimado : 0,
        stock_minimo: prod.tipo === 'Servicio' ? 0 : prod.stock_minimo,
        estado: prod.estado,
        imagen_url: prod.imagen_url ?? null,
        descripcion: prod.descripcion ?? null
      }
    });
  },
  /**
   * Analiza por qué un producto no puede eliminarse (los 4 "candados" de integridad).
   * Devuelve el detalle de cada uno para mostrarle al administrador la razón exacta.
   */
  async getProductDeleteBlockers(id: number): Promise<{
    puedeEliminar: boolean;
    stock: number;
    entradas: number;
    salidas: number;
    cotizaciones: number;
  }> {
    return apiThrow(`/api/productos/${id}/delete-blockers`);
  },
  async deleteProduct(id: number): Promise<boolean> {
    const { data, error } = await apiCall<{ ok: boolean }>(`/api/productos/${id}`, { method: 'DELETE' });
    if (error) return false;
    return Boolean(data?.ok);
  },

  // ==========================================================================
  // ESCRITURA — ENTRADAS (Inbound)
  // ==========================================================================
  // `numero_entrada`/`empresa_id` no viajan en el insert: los asignan los triggers.
  async saveEntrada(ent: Omit<Entrada, 'id' | 'creado_en' | 'numero_entrada' | 'empresa_id' | 'sucursal_id'>): Promise<{ entrada: Entrada; error?: string }> {
    if (ent.cantidad <= 0) {
      return { entrada: {} as Entrada, error: 'La cantidad debe ser mayor que cero.' };
    }
    if (ent.precio_compra_historico < 0) {
      return { entrada: {} as Entrada, error: 'El precio de compra no puede ser negativo.' };
    }
    const { data, error } = await apiCall<{ entrada: any }>('/api/entradas', {
      method: 'POST',
      body: {
        fecha: ent.fecha,
        producto_id: ent.producto_id,
        cantidad: ent.cantidad,
        precio_compra_historico: ent.precio_compra_historico,
        observaciones: ent.observaciones ?? null
      }
    });
    if (error) {
      return { entrada: {} as Entrada, error: error.message || 'No se pudo registrar la entrada. Revisa tu conexión e inténtalo de nuevo.' };
    }
    return { entrada: mapEntrada(data!.entrada) };
  },

  // ==========================================================================
  // ESCRITURA — SALIDAS (Outbound)
  // ==========================================================================
  // `numero_salida`/`empresa_id` no viajan en el insert: los asignan los triggers.
  async saveSalida(sal: Omit<Salida, 'id' | 'creado_en' | 'numero_salida' | 'empresa_id' | 'sucursal_id'>): Promise<{ salida: Salida; error?: string }> {
    if (sal.cantidad <= 0) {
      return { salida: {} as Salida, error: 'La cantidad de salida debe ser mayor que cero.' };
    }
    const { data, error } = await apiCall<{ salida: any }>('/api/salidas', {
      method: 'POST',
      body: {
        fecha: sal.fecha,
        producto_id: sal.producto_id,
        cantidad: sal.cantidad,
        motivo: sal.motivo,
        observaciones: sal.observaciones ?? null
      }
    });
    if (error) {
      return { salida: {} as Salida, error: error.message || 'No se pudo registrar la salida. Revisa tu conexión e inténtalo de nuevo.' };
    }
    return { salida: mapSalida(data!.salida) };
  },

  // ==========================================================================
  // ESCRITURA — COTIZACIONES
  // ==========================================================================
  /**
   * Creación de una cotización por el ADMINISTRADOR (cliente existente).
   *
   * Va por la función `crear_cotizacion_admin` (SECURITY DEFINER, invocada
   * desde server/routes/data.ts) para: generar el número correlativo interno
   * en el servidor y validar los precios acordados. La cotización queda en
   * 'Pendiente' sin reservar ni modificar el inventario.
   */
  async crearCotizacionAdmin(payload: {
    clienteId?: number;
    nombre?: string;
    telefono?: string;
    fecha: string;
    observaciones?: string;
    fechaVencimiento?: string;
    condicionesPago?: string;
    aplicaItbis?: boolean;
    items: { producto_id: number; cantidad: number; precio_unitario_historico: number; descripcion_linea?: string | null }[];
  }): Promise<{ numero?: string; error?: string }> {
    if (payload.items.length === 0) {
      return { error: 'Debe agregar al menos un producto a la cotización.' };
    }
    // Nombre y teléfono son OPCIONALES para el admin; el servidor usa valores por
    // defecto si vienen vacíos.
    const { data, error } = await apiCall<{ numero: string }>('/api/cotizaciones/admin', {
      method: 'POST',
      body: {
        clienteId: payload.clienteId ?? null,
        nombre: payload.nombre?.trim() || null,
        telefono: payload.telefono?.trim() || null,
        fecha: payload.fecha,
        observaciones: payload.observaciones ?? null,
        fechaVencimiento: payload.fechaVencimiento ?? null,
        condicionesPago: payload.condicionesPago ?? null,
        aplicaItbis: payload.aplicaItbis ?? false,
        items: payload.items
      }
    });
    if (error) {
      return { error: mensajeError(error, 'No se pudo guardar la cotización. Revisa tu conexión e inténtalo de nuevo.') };
    }
    return { numero: data?.numero };
  },

  /**
   * Creación PÚBLICA de una cotización (visitante sin sesión, vitrina por slug).
   * `empresaId` viaja explícito porque no hay usuario autenticado con el que
   * resolver la empresa en el servidor (ver crear_cotizacion_publica en reservas.sql).
   */
  async crearCotizacionPublica(payload: {
    empresaId: number;
    nombre: string;
    telefono: string;
    fecha: string;
    observaciones?: string;
    items: { producto_id: number; cantidad: number; descripcion_linea?: string | null }[];
  }): Promise<{ numero?: string; error?: string }> {
    if (payload.items.length === 0) {
      return { error: 'Debe agregar al menos un producto a la cotización.' };
    }
    const { data, error } = await apiCall<{ numero: string }>('/api/cotizaciones/publica', {
      method: 'POST',
      auth: false,
      body: {
        empresaId: payload.empresaId,
        nombre: payload.nombre,
        telefono: payload.telefono,
        fecha: payload.fecha,
        observaciones: payload.observaciones ?? null,
        items: payload.items
      }
    });
    if (error) {
      return { error: mensajeError(error, 'No se pudo enviar la cotización. Revisa tu conexión e inténtalo de nuevo.') };
    }
    return { numero: data?.numero };
  },

  /**
   * Cambia el estado documental de una cotización. Ningún estado reserva o
   * modifica inventario; el movimiento ocurre al emitir una factura.
   */
  async cambiarEstadoCotizacion(id: number, estado: EstadoCotizacion): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/cotizaciones/${id}/estado`, { method: 'PUT', body: { estado } });
    if (error) {
      return { error: mensajeError(error, 'No se pudo actualizar el estado de la cotización.') };
    }
    return {};
  },

  async editarCotizacion(id: number, payload: {
    clienteId?: number | null;
    fecha: string;
    observaciones?: string;
    fechaVencimiento?: string;
    condicionesPago?: string;
    aplicaItbis?: boolean;
    items: { producto_id: number; cantidad: number; precio_unitario_historico: number; descripcion_linea?: string | null }[];
  }): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/cotizaciones/${id}`, { method: 'PUT', body: payload });
    if (error) return { error: mensajeError(error, 'No se pudo guardar la cotización.') };
    return {};
  },

  async deleteCotizacion(id: number): Promise<void> {
    // Los detalles se borran en cascada (ON DELETE CASCADE en el esquema).
    await apiThrow(`/api/cotizaciones/${id}`, { method: 'DELETE' });
  },

  // ==========================================================================
  // ESCRITURA — FACTURAS
  // ==========================================================================
  /**
   * Genera una factura a partir de una cotización YA APROBADA. Verifica el
   * inventario disponible y lo descuenta atómicamente al emitir la factura.
   */
  async crearFacturaDesdeCotizacion(cotizacionId: number): Promise<{ numero?: string; error?: string }> {
    const { data, error } = await apiCall<{ numero: string }>(`/api/facturas/desde-cotizacion/${cotizacionId}`, { method: 'POST' });
    if (error) {
      return { error: mensajeError(error, 'No se pudo generar la factura. Revisa tu conexión e inténtalo de nuevo.') };
    }
    return { numero: data?.numero };
  },

  /**
   * Venta directa de mostrador (sin cotización previa): descuenta stock físico
   * de inmediato, igual que aprobar una cotización.
   */
  async crearFacturaPos(payload: {
    clienteId?: number;
    nombre?: string;
    telefono?: string;
    fecha: string;
    observaciones?: string;
    fechaVencimiento?: string;
    condicionesPago?: string;
    aplicaItbis?: boolean;
    items: { producto_id: number; cantidad: number; precio_unitario_historico: number; descripcion_linea?: string | null }[];
  }): Promise<{ numero?: string; error?: string }> {
    if (payload.items.length === 0) {
      return { error: 'Debe agregar al menos un producto a la factura.' };
    }
    const { data, error } = await apiCall<{ numero: string }>('/api/facturas/pos', {
      method: 'POST',
      body: {
        clienteId: payload.clienteId ?? null,
        nombre: payload.nombre?.trim() || null,
        telefono: payload.telefono?.trim() || null,
        fecha: payload.fecha,
        observaciones: payload.observaciones ?? null,
        fechaVencimiento: payload.fechaVencimiento ?? null,
        condicionesPago: payload.condicionesPago ?? null,
        aplicaItbis: payload.aplicaItbis ?? false,
        items: payload.items
      }
    });
    if (error) {
      return { error: mensajeError(error, 'No se pudo generar la factura. Revisa tu conexión e inténtalo de nuevo.') };
    }
    return { numero: data?.numero };
  },

  /**
   * Anula una factura: repone el stock físico con una entrada compensatoria
   * (mismo mecanismo que revertir una cotización aprobada) y la marca
   * 'Anulada'. No toca el estado de su cotización de origen, si la hay.
   */
  async anularFactura(id: number, motivo: string): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/facturas/${id}/anular`, { method: 'PUT', body: { motivo } });
    if (error) {
      return { error: mensajeError(error, 'No se pudo anular la factura.') };
    }
    return {};
  },

  async archivarFactura(id: number, archivar: boolean, motivo: string): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/facturas/${id}/archivo`, { method: 'PUT', body: { archivar, motivo } });
    return error ? { error: mensajeError(error, 'No se pudo actualizar el archivo de la factura.') } : {};
  },

  async reabrirCotizacion(id: number, motivo: string): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/cotizaciones/${id}/reabrir`, { method: 'PUT', body: { motivo } });
    return error ? { error: mensajeError(error, 'No se pudo reabrir la cotización.') } : {};
  },

  /**
   * Registra un abono sobre una factura Emitida (bitácora factura_pagos, no
   * un flag manual — permite varios abonos parciales). El servidor rechaza un
   * monto que exceda el saldo pendiente; ese mensaje viaja tal cual (mismo
   * mecanismo de mensajeError que el resto de RPCs).
   */
  async registrarPagoFactura(payload: {
    facturaId: number;
    monto: number;
    metodoPago: string;
    fecha: string;
    observaciones?: string;
    referencia?: string;
    descripcionMetodo?: string;
  }): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/facturas/${payload.facturaId}/pagos`, {
      method: 'POST',
      body: {
        monto: payload.monto,
        metodoPago: payload.metodoPago,
        fecha: payload.fecha,
        observaciones: payload.observaciones ?? null,
        referencia: payload.referencia ?? null,
        descripcionMetodo: payload.descripcionMetodo ?? null
      }
    });
    if (error) {
      return { error: mensajeError(error, 'No se pudo registrar el pago. Revisa tu conexión e inténtalo de nuevo.') };
    }
    return {};
  },

  /** Anula un pago mal registrado conservando su historial. */
  async eliminarPagoFactura(pagoId: number, motivo: string): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/facturas/pagos/${pagoId}/anular`, { method: 'PUT', body: { motivo } });
    if (error) {
      return { error: mensajeError(error, 'No se pudo eliminar el pago.') };
    }
    return {};
  },

  async registrarAnticipo(payload: { cotizacionId?: number; citaId?: number; fecha: string; monto: number; metodoPago: string; referencia?: string; descripcionMetodo?: string; observaciones?: string }): Promise<{ error?: string }> {
    const { error } = await apiCall('/api/anticipos', { method: 'POST', body: payload });
    return error ? { error: mensajeError(error, 'No se pudo registrar el anticipo.') } : {};
  },
  async anularAnticipo(id: number, motivo: string): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/anticipos/${id}/anular`, { method: 'PUT', body: { motivo } });
    return error ? { error: mensajeError(error, 'No se pudo anular el anticipo.') } : {};
  },
  async aplicarAnticipo(id: number, facturaId: number, monto?: number): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/anticipos/${id}/aplicar`, { method: 'POST', body: { facturaId, monto } });
    return error ? { error: mensajeError(error, 'No se pudo aplicar el anticipo.') } : {};
  },

  // ==========================================================================
  // SUPER-ADMIN — empresas y membresías
  // ==========================================================================
  /** Resuelve un email ya existente en auth.users a su UUID. Solo la puede
   *  ejecutar un super-administrador (lo valida la propia función en el servidor). */
  async buscarUsuarioPorEmail(email: string): Promise<string | null> {
    const data = await apiThrow<{ id: string | null }>(`/api/usuarios/by-email?email=${encodeURIComponent(email)}`);
    return data?.id ?? null;
  },

  async getEmpresas(): Promise<Empresa[]> {
    const data = await apiThrow<any[]>('/api/empresas');
    return (data ?? []).map(r => ({ ...r, id: n(r.id), miembrosActivos: n(r.miembrosActivos) })) as Empresa[];
  },

  async cambiarEstadoEmpresa(id: number, estado: 'Activa' | 'Suspendida'): Promise<void> {
    await apiThrow(`/api/empresas/${id}/estado`, { method: 'PUT', body: { estado } });
  },

  /**
   * Crea una empresa y su primer usuario (dueño). El usuario debe existir de
   * antemano en auth.users (scripts/create-user.ts, el equivalente del antiguo
   * panel de administración): este flujo
   * solo lo vincula, no crea credenciales nuevas.
   */
  async crearEmpresaConDueno(payload: { nombre: string; slug: string; email: string }): Promise<{ empresa?: Empresa; error?: string }> {
    const { data, error } = await apiCall<{ empresa: Empresa }>('/api/empresas', {
      method: 'POST',
      body: payload
    });
    if (error) {
      if (/no se encontr/i.test(error.message)) {
        return { error: 'No existe ningún usuario con ese correo. Créalo primero con el botón «Crear usuario».' };
      }
      return { error: error.message };
    }
    return { empresa: data?.empresa };
  },

  async getMiembros(empresaId: number): Promise<EmpresaMiembro[]> {
    const data = await apiThrow<any[]>(`/api/empresas/${empresaId}/miembros`);
    return (data ?? []) as EmpresaMiembro[];
  },

  /** Agrega un miembro (dueño o empleado) a una empresa YA EXISTENTE. El
   *  usuario debe existir de antemano en auth.users, igual que arriba. */
  async agregarMiembro(payload: { empresaId: number; email: string; rol: 'dueño' | 'empleado'; permisos: string[] }): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/empresas/${payload.empresaId}/miembros`, {
      method: 'POST',
      body: { email: payload.email, rol: payload.rol, permisos: payload.permisos }
    });
    if (error) {
      if (/no se encontr/i.test(error.message)) {
        return { error: 'No existe ningún usuario con ese correo. Créalo primero con el botón «Crear usuario».' };
      }
      return { error: error.message };
    }
    return {};
  },

  /** El dueño crea la cuenta y asigna el rol dentro de su empresa. */
  async crearMiembroConCuenta(payload: { empresaId: number; email: string; password: string; permisos: string[]; rol: 'dueño' | 'empleado'; alcance_datos: 'empresa' | 'propio' }): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/empresas/${payload.empresaId}/miembros/con-cuenta`, {
      method: 'POST',
      body: { email: payload.email.trim(), password: payload.password, permisos: payload.permisos, rol: payload.rol, alcance_datos: payload.alcance_datos }
    });
    return error ? { error: mensajeError(error, 'No se pudo crear el miembro del equipo.') } : {};
  },

  async actualizarPermisosMiembro(id: number, permisos: string[]): Promise<void> {
    await apiThrow(`/api/miembros/${id}/permisos`, { method: 'PUT', body: { permisos } });
  },

  async actualizarMiembro(
    id: number,
    payload: { rol: 'dueño' | 'empleado'; permisos: string[]; estado: 'Activo' | 'Inactivo'; alcance_datos?: 'empresa' | 'propio'; rol_plantilla_id?: number | null }
  ): Promise<void> {
    await apiThrow(`/api/miembros/${id}`, { method: 'PUT', body: payload });
  },

  async getRolesPlantilla(): Promise<import('./types').RolPlantilla[]> {
    return await apiThrow<import('./types').RolPlantilla[]>('/api/roles-plantilla') ?? [];
  },

  async crearRolPlantilla(payload: { nombre: string; permisos: string[] }): Promise<import('./types').RolPlantilla> {
    const data = await apiThrow<import('./types').RolPlantilla>('/api/roles-plantilla', { method: 'POST', body: payload });
    return data!;
  },

  async actualizarRolPlantilla(id: number, payload: { nombre: string; permisos: string[] }): Promise<void> {
    await apiThrow(`/api/roles-plantilla/${id}`, { method: 'PUT', body: payload });
  },

  async eliminarRolPlantilla(id: number): Promise<void> {
    await apiThrow(`/api/roles-plantilla/${id}`, { method: 'DELETE' });
  },

  async desactivarMiembro(id: number): Promise<void> {
    await apiThrow(`/api/miembros/${id}/desactivar`, { method: 'PUT' });
  },

  /** Crea el login (auth.users) directamente — solo super-admin, verificado
   *  del lado del servidor. Reemplaza el paso manual de create-user.ts. */
  async crearUsuario(payload: { email: string; password: string }): Promise<{ id?: string; error?: string }> {
    const { data, error } = await apiCall<{ id: string; email: string }>('/api/usuarios', {
      method: 'POST',
      body: { email: payload.email.trim(), password: payload.password }
    });
    if (error) {
      return { error: mensajeError(error, 'No se pudo crear el usuario. Revisa tu conexión e inténtalo de nuevo.') };
    }
    return { id: data?.id };
  },

  /** Directorio completo de logins de la plataforma — solo super-admin. */
  async getUsuarios(): Promise<UsuarioPlataforma[]> {
    const data = await apiThrow<any[]>('/api/usuarios');
    return (data ?? []).map(u => ({ ...u, empresaId: u.empresaId != null ? n(u.empresaId) : null })) as UsuarioPlataforma[];
  },

  async getAuditoria(): Promise<RegistroAuditoria[]> {
    const data = await apiThrow<any[]>('/api/auditoria');
    return (data ?? []).map(registro => ({ ...registro, id: n(registro.id) })) as RegistroAuditoria[];
  },

  async restablecerPasswordUsuario(usuarioId: string, password: string): Promise<{ error?: string }> {
    const { error } = await apiCall(`/api/usuarios/${usuarioId}/password`, {
      method: 'PUT',
      body: { password },
    });
    return error ? { error: error.message } : {};
  },

  async getSoporteAccesos(empresaId?: number): Promise<SoporteAcceso[]> {
    const query = empresaId ? `?empresaId=${empresaId}` : '';
    const data = await apiThrow<any[]>(`/api/soporte/accesos${query}`);
    return (data ?? []).map(a => ({ ...a, id: n(a.id), empresa_id: n(a.empresa_id), duracion_horas: n(a.duracion_horas) })) as SoporteAcceso[];
  },

  async abrirSoporte(empresaId: number, motivo: string, duracionHoras: number): Promise<SoporteAcceso> {
    const data = await apiThrow<any>('/api/soporte/accesos', { method: 'POST', body: { empresaId, motivo, duracionHoras } });
    return { ...data, id: n(data.id), empresa_id: n(data.empresa_id), duracion_horas: n(data.duracion_horas) } as SoporteAcceso;
  },

  async cerrarSoporte(accesoId: number): Promise<void> {
    await apiThrow(`/api/soporte/accesos/${accesoId}/cerrar`, { method: 'PUT' });
  },

  async getSolicitudesDatos(empresaId?: number): Promise<SolicitudDatos[]> {
    const query = empresaId ? `?empresaId=${empresaId}` : '';
    const data = await apiThrow<any[]>(`/api/solicitudes-datos${query}`);
    return (data ?? []).map(s => ({ ...s, id: n(s.id), empresa_id: n(s.empresa_id), cliente_id: s.cliente_id == null ? null : n(s.cliente_id) })) as SolicitudDatos[];
  },

  async crearSolicitudDatos(payload: { empresaId?: number; clienteId?: number | null; tipo: TipoSolicitudDatos; solicitanteNombre: string; solicitanteContacto: string; detalle: string }): Promise<SolicitudDatos> {
    const data = await apiThrow<any>('/api/solicitudes-datos', { method: 'POST', body: payload });
    return { ...data, id: n(data.id), empresa_id: n(data.empresa_id), cliente_id: data.cliente_id == null ? null : n(data.cliente_id) } as SolicitudDatos;
  },

  async actualizarSolicitudDatos(id: number, estado: EstadoSolicitudDatos, resolucion: string): Promise<void> {
    await apiThrow(`/api/solicitudes-datos/${id}`, { method: 'PUT', body: { estado, resolucion } });
  },

  async descargarExportacionEmpresa(empresaId: number, opciones: { clienteId?: number | null; accesoId?: number | null } = {}): Promise<void> {
    if (!API_URL) throw new Error('La API no está configurada.');
    const params = new URLSearchParams();
    if (opciones.clienteId) params.set('clienteId', String(opciones.clienteId));
    if (opciones.accesoId) params.set('accesoId', String(opciones.accesoId));
    const token = getAccessToken();
    const respuesta = await fetch(`${API_URL}/api/empresas/${empresaId}/exportacion${params.size ? `?${params}` : ''}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!respuesta.ok) {
      const error = await respuesta.json().catch(() => null);
      throw new Error(error?.error?.message ?? 'No se pudo exportar la información.');
    }
    const blob = await respuesta.blob();
    const disposicion = respuesta.headers.get('Content-Disposition') ?? '';
    const nombre = /filename="([^"]+)"/.exec(disposicion)?.[1] ?? `pymex-empresa-${empresaId}.xlsx`;
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();
    URL.revokeObjectURL(url);
  }
};
