/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Fase 1 SaaS — fundamentos multi-tenant. Cada fila de negocio pertenece a una
// `Empresa` (empresa_id, lo completa un trigger en el servidor; nunca lo envía
// el frontend). El perfil del usuario autenticado (empresa, rol, permisos) es
// `PerfilUsuario`, ver src/data.ts::getMiPerfil().

export interface TemaEmpresa {
  primary: string;
  secondary: string;
  background: string;
}

export interface DatosEmpresa {
  nombre: string;
  razon_social?: string | null;
  rnc?: string | null;
  direccion?: string | null;
  telefono?: string | null;
  whatsapp?: string | null;
  correo?: string | null;
  sitio_web?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  mensaje_documentos?: string | null;
  mostrar_direccion_documentos: boolean;
}

export interface Empresa extends DatosEmpresa {
  id: number;
  slug: string;
  estado: 'Activa' | 'Suspendida';
  logo_url?: string | null;
  tema?: TemaEmpresa | null;
  creado_en: string;
  /** Solo lo llena GET /api/empresas (merge server-side, ver server/routes/data.ts) — cuántos miembros con estado='Activo' tiene. */
  miembrosActivos?: number;
}

export interface RolPlantilla {
  id: number;
  empresa_id: number;
  nombre: string;
  permisos: string[];
  creado_en: string;
}

export interface EmpresaMiembro {
  id: number;
  empresa_id: number;
  usuario_id: string;
  email: string;
  rol: 'dueño' | 'empleado';
  permisos: string[];
  estado: 'Activo' | 'Inactivo';
  /** 'empresa' = ve todos los registros de la empresa; 'propio' = solo los que él creó. */
  alcance_datos: 'empresa' | 'propio';
  rol_plantilla_id?: number | null;
  creado_en: string;
}

export interface Sucursal {
  id: number;
  empresa_id: number;
  nombre: string;
  codigo: string;
  direccion?: string | null;
  telefono?: string | null;
  estado: 'Activa' | 'Inactiva';
  es_principal: boolean;
  asignada?: boolean;
  es_predeterminada?: boolean;
  creado_en?: string;
}

export type EstadoTransferencia = 'Borrador' | 'Solicitada' | 'Aprobada' | 'Aprobada parcialmente' | 'Rechazada' | 'En tránsito' | 'Completada' | 'Cancelada';

export interface TransferenciaDetalle {
  id: number;
  producto_id: number;
  producto: string;
  cantidad_solicitada: number;
  cantidad_aprobada: number;
}

export interface SolicitudTransferencia {
  id: number;
  empresa_id: number;
  sucursal_solicitante_id: number;
  sucursal_origen_id: number;
  sucursal_solicitante: string;
  sucursal_origen: string;
  estado: EstadoTransferencia;
  observaciones?: string | null;
  respuesta?: string | null;
  creado_en: string;
  detalles: TransferenciaDetalle[];
}

/** Directorio completo de logins de la plataforma (GET /api/usuarios, solo
 *  super-admin) — incluye usuarios sin ninguna empresa asignada todavía. */
export interface UsuarioPlataforma {
  id: string;
  email: string;
  creadoEn: string;
  empresaId: number | null;
  empresaNombre: string | null;
  rol: 'dueño' | 'empleado' | null;
  estadoMembresia: 'Activo' | 'Inactivo' | null;
  mustChangePassword: boolean;
}

export interface RegistroAuditoria {
  id: number;
  actor_usuario_id: string;
  actor_email: string | null;
  accion: string;
  objetivo_tipo: string;
  objetivo_id: string | null;
  detalles: Record<string, unknown>;
  creado_en: string;
}

export interface SoporteAcceso {
  id: number;
  empresa_id: number;
  empresa_nombre?: string;
  actor_usuario_id: string;
  motivo: string;
  duracion_horas: number;
  estado: 'Activo' | 'Cerrado';
  expira_en: string;
  cerrado_en?: string | null;
  creado_en: string;
}

export type TipoSolicitudDatos = 'Entrega' | 'Corrección' | 'Eliminación';
export type EstadoSolicitudDatos = 'Recibida' | 'En revisión' | 'Completada' | 'Rechazada';

export interface SolicitudDatos {
  id: number;
  empresa_id: number;
  empresa_nombre?: string;
  cliente_id?: number | null;
  cliente_nombre?: string | null;
  tipo: TipoSolicitudDatos;
  solicitante_nombre: string;
  solicitante_contacto: string;
  detalle: string;
  estado: EstadoSolicitudDatos;
  resolucion?: string | null;
  creado_en: string;
  actualizado_en: string;
}

/** Perfil derivado de la sesión activa: a qué empresa pertenece el usuario
 *  (si a alguna) y qué puede hacer. Ver src/permissions.ts. */
export interface PerfilUsuario {
  email: string;
  empresaId: number | null;
  empresaNombre: string | null;
  empresaLogoUrl: string | null;
  empresaTema: TemaEmpresa | null;
  empresaDatos?: DatosEmpresa | null;
  rol: 'dueño' | 'empleado' | null;
  permisos: string[];
  esSuperAdmin: boolean;
  sucursales?: Sucursal[];
  sucursalActivaId?: number | null;
}

export interface Producto {
  id: number;
  /**
   * Código único por empresa (formato P-0001 para Producto, S-0001 para
   * Servicio — ver generar_codigo_producto() en supabase/tipos_producto.sql).
   * Lo genera la base con un trigger al insertar y es inmutable: no se envía
   * al crear ni se puede editar después.
   */
  codigo: string;
  /**
   * 'Producto' = stock físico rastreado (cantidad_disponible/stock_minimo,
   * Entradas/Salidas). 'Servicio' = sin stock: nunca aparece en Entradas ni
   * Salidas, nunca bloquea una cotización/factura por "sin stock disponible"
   * (ver supabase/tipos_producto.sql). Todo el código que lee los campos de
   * stock de abajo debe primero comprobar `tipo === 'Producto'`.
   */
  tipo: 'Producto' | 'Servicio';
  /** Servicio reutilizable creado automáticamente para conceptos no recurrentes. */
  es_servicio_general?: boolean;
  nombre: string;
  /** Categoría libre y opcional (sin tabla de categorías fija). */
  categoria?: string;
  precio_venta: number;
  /** Costo directo estimado de un servicio; siempre 0 para productos físicos. */
  costo_estimado: number;
  /** Costo promedio ponderado en la sucursal activa; límite inferior para descuentos internos. */
  costo_unitario?: number;
  cantidad_disponible: number; // Stock FÍSICO (bodega). Sin sentido para un Servicio (siempre 0). No cambia al cotizar.
  stock_minimo: number; // Sin sentido para un Servicio (siempre 0, el form no lo pide).
  estado: 'Activo' | 'Inactivo';
  imagen_url?: string;
  descripcion?: string;
  actualizado_en: string;
  empresa_id: number;
  /**
   * Campos derivados del sistema de reservas (los calcula el servidor, no se
   * almacenan en la tabla productos). Presentes al leer con getProductos().
   *   stock_reservado  = unidades comprometidas en transferencias aprobadas.
   *   stock_disponible = cantidad_disponible − stock_reservado (nunca < 0).
   * Las cotizaciones nunca forman parte de esta reserva. El Catálogo y los formularios usan stock_disponible — pero
   * solo tiene sentido para 'Producto'; para 'Servicio' no hay techo real,
   * ver src/utils/cart.ts.
   */
  stock_reservado?: number;
  stock_disponible?: number;
  /** Total de todas las sucursales; la cantidad_disponible es la sucursal activa. */
  cantidad_consolidada?: number;
}

export interface Proveedor {
  id: number;
  nombre: string;
  empresa: string;
  telefono: string;
  correo?: string;
  direccion?: string;
  creado_en: string;
  empresa_id: number;
}

export interface Cliente {
  id: number;
  nombre: string;
  nombres?: string;
  apellidos?: string;
  rnc?: string;
  persona_contacto?: string;
  telefono: string;
  correo?: string;
  direccion?: string;
  creado_en: string;
  empresa_id: number;
}

export interface Entrada {
  id: number;
  /**
   * Número de entrada (formato ENT-2026-001, correlativo por empresa). Lo
   * genera PostgreSQL al insertar y es inmutable.
   */
  numero_entrada: string;
  fecha: string;
  producto_id: number;
  /**
   * Obsoleto. Las entradas ya no piden ni guardan proveedor: en los registros
   * nuevos siempre es `undefined`. Solo lo conservan las entradas antiguas, que
   * siguen protegidas contra el borrado de su proveedor.
   */
  proveedor_id?: number;
  cantidad: number;
  precio_compra_historico: number;
  observaciones?: string;
  creado_en: string;
  empresa_id: number;
  sucursal_id: number;
}

export type MotivoSalida = 'Venta' | 'Merma' | 'Daño' | 'Uso interno' | 'Otro';

export interface Salida {
  id: number;
  /** Número de salida (SAL-2026-001, correlativo por empresa). Generado por
   *  PostgreSQL e inmutable, como el de Entrada. */
  numero_salida: string;
  fecha: string;
  producto_id: number;
  cantidad: number;
  motivo: MotivoSalida;
  observaciones?: string;
  creado_en: string;
  empresa_id: number;
  sucursal_id: number;
}

export type EstadoCotizacion = 'Pendiente' | 'Aprobada' | 'Rechazada';

export interface Cotizacion {
  id: number;
  numero_cotizacion: string;
  fecha: string;
  cliente_id: number;
  subtotal: number;
  aplica_itbis: boolean;
  itbis: number;
  total: number;
  observaciones?: string;
  estado: EstadoCotizacion;
  creado_en: string;
  empresa_id: number;
  sucursal_id: number;
  creado_por?: string | null;
  fecha_vencimiento?: string | null;
  condiciones_pago?: string | null;
}

export interface CotizacionDetalle {
  id: number;
  cotizacion_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario_historico: number;
  costo_unitario_historico: number;
  subtotal_linea: number;
  nombre_historico: string;
  descripcion_linea?: string | null;
  empresa_id: number;
}

export type EstadoFactura = 'Emitida' | 'Anulada';

export interface Factura {
  id: number;
  numero_factura: string;
  fecha: string;
  cliente_id: number;
  /** null = venta directa de mostrador (sin cotización previa). */
  cotizacion_id: number | null;
  subtotal: number;
  aplica_itbis: boolean;
  itbis: number;
  total: number;
  observaciones?: string;
  estado: EstadoFactura;
  creado_en: string;
  empresa_id: number;
  sucursal_id: number;
  creado_por?: string | null;
  fecha_vencimiento?: string | null;
  condiciones_pago?: string | null;
  motivo_anulacion?: string | null;
  anulada_por?: string | null;
  anulada_en?: string | null;
  archivada?: boolean;
  archivada_por?: string | null;
  archivada_en?: string | null;
  /**
   * Derivados de la bitácora `factura_pagos` (los calcula el servidor, no se
   * almacenan en la tabla `facturas` — mismo motivo que `stock_disponible` en
   * `Producto`: evita que dos fuentes de verdad se desincronicen). Presentes
   * al leer con getFacturas(). Esto es solo estado de cobro; el ITBIS opcional
   * del documento se conserva por separado y no convierte la factura en fiscal.
   */
  pagado?: number;
  saldo_pendiente?: number;
}

export interface FacturaDetalle {
  id: number;
  factura_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario_historico: number;
  costo_unitario_historico: number;
  subtotal_linea: number;
  nombre_historico: string;
  descripcion_linea?: string | null;
  empresa_id: number;
}

export type MetodoPago = 'Efectivo' | 'Transferencia' | 'Tarjeta' | 'Otro';

export interface FacturaPago {
  id: number;
  factura_id: number;
  fecha: string;
  monto: number;
  estado: 'Activo' | 'Anulado';
  metodo_pago: MetodoPago;
  observaciones?: string;
  numero_recibo?: string | null;
  referencia?: string | null;
  descripcion_metodo?: string | null;
  registrado_por?: string | null;
  anulado_por?: string | null;
  anulado_en?: string | null;
  motivo_anulacion?: string | null;
  creado_en: string;
  empresa_id: number;
}

export interface Anticipo {
  id: number;
  empresa_id: number;
  sucursal_id: number;
  cliente_id: number;
  cotizacion_id?: number | null;
  cita_id?: number | null;
  numero_recibo: string;
  fecha: string;
  monto: number;
  monto_aplicado: number;
  monto_disponible: number;
  metodo_pago: MetodoPago;
  referencia?: string | null;
  descripcion_metodo?: string | null;
  observaciones?: string | null;
  estado: 'Activo' | 'Anulado';
  motivo_anulacion?: string | null;
  creado_en: string;
  aplicaciones: { factura_id: number; monto: number; creado_en?: string }[];
}

export interface ResumenFinancieroDia {
  fecha: string;
  ventas: number;
  cobros: number;
  compras: number;
  costo_ventas: number;
  gastos: number;
  utilidad_bruta: number;
  utilidad_neta: number;
  flujo_caja: number;
  resultado: number;
  facturas: number;
  entradas: number;
  salidas: number;
  gastos_registrados: number;
  unidades_entrada: number;
  unidades_salida: number;
}

export type CategoriaGasto = 'Nómina' | 'Alquiler' | 'Servicios' | 'Transporte' | 'Mantenimiento' | 'Mercadeo' | 'Suministros' | 'Comisiones' | 'Otros';
export type MetodoPagoGasto = 'Efectivo' | 'Transferencia' | 'Tarjeta' | 'Cheque' | 'Otro';

export interface Gasto {
  id: number;
  fecha: string;
  categoria: CategoriaGasto;
  concepto: string;
  monto: number;
  metodo_pago: MetodoPagoGasto;
  observaciones?: string;
  estado: 'Activo' | 'Anulado';
  creado_en: string;
  empresa_id: number;
  sucursal_id: number;
}

export type TipoMovimientoCaja = 'Aporte' | 'Retiro';

export interface MovimientoCaja {
  id: number;
  tipo: TipoMovimientoCaja;
  monto: number;
  concepto: string;
  registrado_por: string;
  creado_en: string;
}

export interface CierreCaja {
  id: number;
  empresa_id: number;
  sucursal_id: number;
  fecha: string;
  estado: 'Abierta' | 'Cerrada';
  saldo_inicial_esperado: number;
  saldo_inicial_contado: number;
  diferencia_apertura: number;
  cobros_efectivo: number;
  gastos_efectivo: number;
  aportes: number;
  retiros: number;
  efectivo_esperado_actual: number;
  efectivo_esperado_cierre?: number | null;
  efectivo_contado_cierre?: number | null;
  diferencia_cierre?: number | null;
  retiro_cierre: number;
  saldo_final?: number | null;
  observaciones_apertura?: string | null;
  observaciones_cierre?: string | null;
  motivo_ultima_correccion?: string | null;
  abierto_en: string;
  cerrado_en?: string | null;
  corregido_en?: string | null;
  requiere_revision: boolean;
  movimientos: MovimientoCaja[];
}

export interface ResumenFinancieroMensual {
  periodo: string;
  desde: string;
  hasta: string;
  sucursal: { id: number; nombre: string } | null;
  resumen: {
    ventas: number;
    cobros: number;
    cobros_facturas: number;
    compras: number;
    costo_ventas: number;
    gastos: number;
    utilidad_bruta: number;
    utilidad_neta: number;
    flujo_caja: number;
    resultado: number;
    saldo_pendiente: number;
    anticipos_recibidos: number;
    anticipos_aplicados: number;
    anticipos_disponibles: number;
    facturas_emitidas: number;
    entradas_registradas: number;
    salidas_registradas: number;
    gastos_registrados: number;
    unidades_entrada: number;
    unidades_salida: number;
  };
  comparacion: {
    ventas_mes_anterior: number;
    utilidad_neta_mes_anterior: number;
    resultado_mes_anterior: number;
    variacion_ventas_porcentaje: number | null;
    variacion_utilidad_porcentaje: number | null;
    variacion_resultado_porcentaje: number | null;
  };
  gastos_detalle: Gasto[];
  cobros_por_metodo: Array<{ metodo: string; monto: number }>;
  actividad: {
    cotizaciones: number;
    citas: number;
    transferencias: number;
    clientes_nuevos: number;
    productos_nuevos: number;
    anticipos: number;
  };
  dias: ResumenFinancieroDia[];
}

export type EstadoCita = 'Pendiente' | 'Confirmada' | 'Completada' | 'Cancelada';

/** Registro de agenda para servicios (ver supabase/citas.sql) — no genera
 *  venta ni descuenta stock, es solo un recordatorio de horario. */
export interface Cita {
  id: number;
  /** null = sin cliente asignado (recordatorio genérico). */
  cliente_id: number | null;
  /** null = sin servicio catalogado específico. */
  producto_id: number | null;
  titulo: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  /** Persona, equipo o espacio cuya disponibilidad se reserva. */
  responsable: string;
  /** Anticipación del recordatorio, entre 0 y 10080 minutos. */
  recordatorio_minutos: number;
  estado: EstadoCita;
  observaciones?: string;
  creado_en: string;
  empresa_id: number;
  sucursal_id: number;
  creado_por?: string | null;
}
