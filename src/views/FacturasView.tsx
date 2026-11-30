/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Receipt, Ban, AlertTriangle, User, Calendar, Download, MessageCircle, Printer, DollarSign, Trash2, X, Package, Archive, ArchiveRestore } from 'lucide-react';
import { Factura, FacturaDetalle, FacturaPago, MetodoPago, Producto, Cliente, PerfilUsuario, Entrada, Anticipo } from '../types';
import { StorageManager } from '../data';
import DataTable, { ColumnDef } from '../components/DataTable';
import BadgeEstado from '../components/BadgeEstado';
import { construirCotizacionPdf, textoWhatsApp, CotizacionPdfData } from '../utils/cotizacionPdf';
import { formatearMoneda } from '../utils/moneda';
import { useConfirm } from '../components/ConfirmDialog';
import TicketTermico, { TicketTermicoData } from '../components/TicketTermico';
import SearchSelect from '../components/SearchSelect';
import ClientAutocomplete from '../components/ClientAutocomplete';
import { precioSugeridoInterno } from '../utils/discount';
import { useModalDialog } from '../hooks/useModalDialog';
import LineObservationDialog, { LineObservationButton } from '../components/LineObservationDialog';
import { costoHistoricoPorProducto } from '../utils/margen';
import { fechaLocalISO } from '../utils/fecha';
import { descargarReciboPago } from '../utils/reciboPagoPdf';
import DocumentDraftRecovery from '../components/DocumentDraftRecovery';
import ReasonDialog from '../components/ReasonDialog';
import {
  commercialDocumentDraftKey,
  hasMeaningfulCommercialDraft,
  loadCommercialDocumentDraft,
  removeCommercialDocumentDraft,
  revalidateCommercialDraftLines,
  saveCommercialDocumentDraft,
  type CommercialDocumentDraftData,
  type StoredCommercialDocumentDraft,
} from '../utils/documentDraft';

interface FacturasViewProps {
  id?: string;
  facturas: Factura[];
  detalles: FacturaDetalle[];
  pagos: FacturaPago[];
  productos: Producto[];
  clientes: Cliente[];
  entradas: Entrada[];
  onRefreshData: () => void | Promise<void>;
  perfil: PerfilUsuario;
  puede: (permiso: string) => boolean;
  onNavigate?: (tab: string) => void;
  anticipos: Anticipo[];
}

/** Estado de pago derivado del saldo pendiente — nunca se guarda, se calcula
 *  siempre de `pagado`/`saldo_pendiente` (ver supabase/pagos_factura.sql). */
type EstadoPago = 'Pendiente' | 'Parcial' | 'Vencida' | 'Pagada' | 'Sin saldo';
type FiltroEstadoPago = 'Todas' | EstadoPago;

interface LineaFacturaRapida {
  key: number;
  productoId: number | '';
  cantidad: string;
  precioUnitario: string;
  descripcionLinea: string;
}

let nextLineaFacturaKey = 1;
const lineaFacturaVacia = (): LineaFacturaRapida => ({
  key: nextLineaFacturaKey++, productoId: '', cantidad: '1', precioUnitario: '', descripcionLinea: '',
});
const calcularItbis = (subtotal: number): number => Math.round(subtotal * 18) / 100;

function cantidadMaxima(producto?: Producto): number {
  if (!producto) return 0;
  if (producto.tipo === 'Servicio') return 1_000_000;
  return Math.max(0, Math.floor(producto.stock_disponible ?? producto.cantidad_disponible));
}

function estadoPagoDe(factura: Factura): EstadoPago {
  if (factura.total <= 0) return 'Sin saldo';
  const saldo = factura.saldo_pendiente ?? factura.total;
  const pagado = factura.pagado ?? 0;
  if (saldo <= 0) return 'Pagada';
  if (factura.fecha_vencimiento && factura.fecha_vencimiento < fechaLocalISO()) return 'Vencida';
  if (pagado > 0) return 'Parcial';
  return 'Pendiente';
}

const COLORES_ESTADO_PAGO: Record<string, { bg: string; text: string }> = {
  Pendiente: { bg: 'bg-amber-100 text-amber-800 border-amber-200', text: 'text-amber-800' },
  Parcial: { bg: 'bg-blue-100 text-blue-800 border-blue-200', text: 'text-blue-800' },
  Vencida: { bg: 'bg-rose-100 text-rose-800 border-rose-200', text: 'text-rose-800' },
  Pagada: { bg: 'bg-success/15 text-success border-success/20', text: 'text-success' },
  'Sin saldo': { bg: 'bg-gray-100 text-gray-700 border-gray-200', text: 'text-gray-700' }
};

const METODOS_PAGO: MetodoPago[] = ['Efectivo', 'Transferencia', 'Tarjeta', 'Otro'];

/**
 * Historial y gestión de facturas (documento simple, no fiscal). Las facturas
 * nacen desde `CotizacionesView` (botón "Generar factura" sobre una cotización
 * Aprobada) o desde el carrito del Catálogo ("Facturar ahora", venta directa
 * de mostrador) — esta vista solo las lista, muestra su detalle, permite
 * descargar/enviar el documento, e imprimirlo/anularlo.
 */
export default function FacturasView({
  id,
  facturas,
  detalles,
  pagos,
  productos,
  clientes,
  entradas,
  onRefreshData,
  perfil,
  puede,
  onNavigate,
  anticipos,
}: FacturasViewProps) {
  const { confirm, confirmDialog } = useConfirm();

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedFactura, setSelectedFactura] = useState<Factura | null>(null);
  const [estadoError, setEstadoError] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [ticketPreviewData, setTicketPreviewData] = useState<TicketTermicoData | null>(null);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [isPrintingTicket, setIsPrintingTicket] = useState(false);
  const printingTicketRef = useRef(false);
  const afterPrintListenerRef = useRef<(() => void) | null>(null);
  const imprimirTicketBtnRef = useRef<HTMLButtonElement | null>(null);

  // Formulario "Registrar pago"
  const [formMonto, setFormMonto] = useState('');
  const [formMetodo, setFormMetodo] = useState<MetodoPago>('Efectivo');
  const [formFechaPago, setFormFechaPago] = useState('');
  const [formObsPago, setFormObsPago] = useState('');
  const [formReferenciaPago, setFormReferenciaPago] = useState('');
  const [formDescripcionMetodo, setFormDescripcionMetodo] = useState('');
  const [pagoError, setPagoError] = useState<string | null>(null);
  const [pagoBusy, setPagoBusy] = useState(false);
  const [filtroEstadoPago, setFiltroEstadoPago] = useState<FiltroEstadoPago>('Todas');
  const [mostrarArchivadas, setMostrarArchivadas] = useState(false);
  const [facturaAccion, setFacturaAccion] = useState<{ factura: Factura; tipo: 'anular' | 'archivar' | 'restaurar' } | null>(null);
  const [accionBusy, setAccionBusy] = useState(false);
  const [accionError, setAccionError] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [observationLineKey, setObservationLineKey] = useState<number | null>(null);
  const [createNombre, setCreateNombre] = useState('');
  const [createTelefono, setCreateTelefono] = useState('');
  const [createFecha, setCreateFecha] = useState(fechaLocalISO);
  const [createObservaciones, setCreateObservaciones] = useState('');
  const [createFechaVencimiento, setCreateFechaVencimiento] = useState('');
  const [createCondicionesPago, setCreateCondicionesPago] = useState('Contado');
  const [createAplicaItbis, setCreateAplicaItbis] = useState(false);
  const [createLineas, setCreateLineas] = useState<LineaFacturaRapida[]>([]);
  const [productoAgregarId, setProductoAgregarId] = useState<number | ''>('');
  const [createBusy, setCreateBusy] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createDraftKey, setCreateDraftKey] = useState<string | null>(null);
  const [pendingCreateDraft, setPendingCreateDraft] = useState<StoredCommercialDocumentDraft | null>(null);
  const [createDraftNotice, setCreateDraftNotice] = useState('');
  const pendingFacturaNumeroRef = useRef<string | null>(null);

  useEffect(() => () => {
    const listener = afterPrintListenerRef.current;
    if (listener) window.removeEventListener('afterprint', listener);
    afterPrintListenerRef.current = null;
    printingTicketRef.current = false;
  }, []);

  const activeDetails = useMemo(() => {
    if (!selectedFactura) return [];
    return detalles.filter(d => d.factura_id === selectedFactura.id);
  }, [selectedFactura, detalles]);

  const activePagos = useMemo(() => {
    if (!selectedFactura) return [];
    return pagos
      .filter(p => p.factura_id === selectedFactura.id)
      .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : b.id - a.id));
  }, [selectedFactura, pagos]);

  const aplicacionesAnticipo = useMemo(() => selectedFactura ? anticipos.flatMap(a =>
    a.aplicaciones.filter(ap => ap.factura_id === selectedFactura.id).map(ap => ({ anticipo: a, monto: ap.monto }))
  ) : [], [anticipos, selectedFactura]);

  const saldosDelRecibo = (pago: FacturaPago) => {
    if (!facturaActual) return { saldoAnterior: 0, saldoLuego: 0 };
    const instante = new Date(pago.creado_en).getTime();
    const anticiposPrevios = anticipos.flatMap(a => a.aplicaciones)
      .filter(a => a.factura_id === facturaActual.id && (!a.creado_en || new Date(a.creado_en).getTime() <= instante))
      .reduce((total, a) => total + Number(a.monto), 0);
    const pagosPrevios = pagos.filter(p => p.factura_id === facturaActual.id && p.id !== pago.id && new Date(p.creado_en).getTime() < instante
      && (p.estado === 'Activo' || !p.anulado_en || new Date(p.anulado_en).getTime() > instante))
      .reduce((total, p) => total + Number(p.monto), 0);
    const saldoAnterior = Math.max(0, Number(facturaActual.total) - anticiposPrevios - pagosPrevios);
    return { saldoAnterior, saldoLuego: Math.max(0, saldoAnterior - Number(pago.monto)) };
  };

  // Versión siempre fresca de la factura abierta (facturas se actualiza tras
  // onRefreshData; selectedFactura es una copia fija del momento en que se
  // abrió el modal) — el saldo/estado de pago debe reflejar el último pago
  // registrado sin tener que cerrar y reabrir el modal.
  const facturaActual = useMemo(() => {
    if (!selectedFactura) return null;
    return facturas.find(f => f.id === selectedFactura.id) ?? selectedFactura;
  }, [selectedFactura, facturas]);

  const saldoPendientePago = Math.max(0, facturaActual?.saldo_pendiente ?? facturaActual?.total ?? 0);
  const montoPagoIngresado = Number(formMonto);
  const montoPagoEsValido = formMonto !== '' && Number.isFinite(montoPagoIngresado) && montoPagoIngresado > 0;
  const montoPagoExcedeSaldo = montoPagoEsValido && montoPagoIngresado > saldoPendientePago;
  const saldoLuegoDelPago = Math.max(0, saldoPendientePago - (montoPagoEsValido ? montoPagoIngresado : 0));

  // Emitidas primero (documentos activos), Anuladas al final; dentro de cada
  // grupo, las más recientes primero.
  const facturasOrdenadas = useMemo(() => {
    return [...facturas].sort((a, b) => {
      if (a.estado !== b.estado) return a.estado === 'Emitida' ? -1 : 1;
      if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
      return b.id - a.id;
    });
  }, [facturas]);

  const facturasFiltradas = useMemo(() => {
    const visibles = facturasOrdenadas.filter(factura => Boolean(factura.archivada) === mostrarArchivadas);
    if (filtroEstadoPago === 'Todas') return visibles;
    return visibles.filter(factura =>
      factura.estado !== 'Anulada' && estadoPagoDe(factura) === filtroEstadoPago
    );
  }, [facturasOrdenadas, filtroEstadoPago, mostrarArchivadas]);

  const productosActivos = useMemo(() => productos.filter(producto => producto.estado === 'Activo'), [productos]);

  // Costo unitario promedio ponderado acumulado hasta la FECHA del documento,
  // replicando la fórmula SQL del servidor (validarPreciosVenta). Así el
  // "mínimo" mostrado coincide con el costo que la API valida al guardar.
  const sucursalIdFactura = perfil.sucursalActivaId ?? 0;
  const costosHistoricos = useMemo(
    () => costoHistoricoPorProducto(entradas, sucursalIdFactura, createFecha),
    [entradas, sucursalIdFactura, createFecha]
  );
  const costoMinimoDe = (producto: Producto | undefined): number => {
    if (!producto) return 0;
    if (producto.tipo === 'Servicio') return 0;
    return costosHistoricos.get(producto.id) ?? producto.costo_unitario ?? 0;
  };

  const currentCreateDraft = useMemo<CommercialDocumentDraftData>(() => ({
    nombre: createNombre,
    telefono: createTelefono,
    fecha: createFecha,
    observaciones: createObservaciones,
    fechaVencimiento: createFechaVencimiento,
    condicionesPago: createCondicionesPago,
    aplicaItbis: createAplicaItbis,
    lineas: createLineas
      .filter(linea => linea.productoId !== '')
      .map(linea => ({
        productoId: linea.productoId as number,
        cantidad: linea.cantidad,
        precioUnitario: linea.precioUnitario,
        descripcionLinea: linea.descripcionLinea,
      })),
  }), [createNombre, createTelefono, createFecha, createObservaciones, createFechaVencimiento, createCondicionesPago, createAplicaItbis, createLineas]);

  const handleOpenCreate = () => {
    setCreateNombre('');
    setCreateTelefono('');
    setCreateFecha(fechaLocalISO());
    setCreateObservaciones('');
    setCreateFechaVencimiento('');
    setCreateCondicionesPago('Contado');
    setCreateAplicaItbis(false);
    setCreateLineas([]);
    setProductoAgregarId('');
    setCreateError(null);
    const key = commercialDocumentDraftKey('factura', perfil);
    setCreateDraftKey(key);
    setPendingCreateDraft(loadCommercialDocumentDraft(key));
    setCreateDraftNotice('');
    setIsCreateOpen(true);
  };

  useEffect(() => {
    if (!isCreateOpen || pendingCreateDraft) return;
    if (!hasMeaningfulCommercialDraft(currentCreateDraft)) {
      removeCommercialDocumentDraft(createDraftKey);
      return;
    }
    const timer = window.setTimeout(() => {
      saveCommercialDocumentDraft(createDraftKey, currentCreateDraft);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [isCreateOpen, pendingCreateDraft, createDraftKey, currentCreateDraft]);

  useEffect(() => {
    if (!isCreateOpen || pendingCreateDraft) return;
    const persistImmediately = () => saveCommercialDocumentDraft(createDraftKey, currentCreateDraft);
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') persistImmediately();
    };
    window.addEventListener('pagehide', persistImmediately);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', persistImmediately);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isCreateOpen, pendingCreateDraft, createDraftKey, currentCreateDraft]);

  const discardCreateDraft = () => {
    removeCommercialDocumentDraft(createDraftKey);
    setPendingCreateDraft(null);
    setCreateDraftNotice('Borrador descartado. Puedes empezar un documento nuevo.');
  };

  const recoverCreateDraft = () => {
    if (!pendingCreateDraft) return;
    const draft = pendingCreateDraft.data;
    const costs = costoHistoricoPorProducto(entradas, sucursalIdFactura, draft.fecha || fechaLocalISO());
    const revalidated = revalidateCommercialDraftLines(draft.lineas, productos, costs);
    const recoveredLines: LineaFacturaRapida[] = revalidated.lines.map(line => ({ ...line, key: nextLineaFacturaKey++ }));

    setCreateNombre(draft.nombre ?? '');
    setCreateTelefono(draft.telefono ?? '');
    setCreateFecha(draft.fecha || fechaLocalISO());
    setCreateObservaciones(draft.observaciones ?? '');
    setCreateFechaVencimiento(draft.fechaVencimiento ?? '');
    setCreateCondicionesPago(draft.condicionesPago || 'Contado');
    setCreateAplicaItbis(Boolean(draft.aplicaItbis));
    setCreateLineas(recoveredLines);
    const recoveredDraft: CommercialDocumentDraftData = {
      nombre: draft.nombre ?? '',
      telefono: draft.telefono ?? '',
      fecha: draft.fecha || fechaLocalISO(),
      observaciones: draft.observaciones ?? '',
      fechaVencimiento: draft.fechaVencimiento ?? '',
      condicionesPago: draft.condicionesPago || 'Contado',
      aplicaItbis: Boolean(draft.aplicaItbis),
      lineas: recoveredLines.map(line => ({
        productoId: line.productoId as number,
        cantidad: line.cantidad,
        precioUnitario: line.precioUnitario,
        descripcionLinea: line.descripcionLinea,
      })),
    };
    removeCommercialDocumentDraft(createDraftKey);
    saveCommercialDocumentDraft(createDraftKey, recoveredDraft);
    setPendingCreateDraft(null);
    setCreateDraftNotice(revalidated.adjusted > 0
      ? `Borrador recuperado. Se ajustaron o retiraron ${revalidated.adjusted} líneas según la disponibilidad y los precios actuales.`
      : 'Borrador recuperado correctamente.');
  };

  useEffect(() => {
    const abrirDesdeAccesoRapido = window.sessionStorage.getItem('pymex_abrir_nueva_factura') === '1';
    if (!abrirDesdeAccesoRapido) return;

    if (!puede('facturas.crear')) {
      window.sessionStorage.removeItem('pymex_abrir_nueva_factura');
      return;
    }
    // Al cambiar de ruta App puede estar recargando los datos de la sucursal.
    // Conserva la intención hasta que existan productos y el modal se abra.
    if (productos.length === 0) return;

    window.sessionStorage.removeItem('pymex_abrir_nueva_factura');
    handleOpenCreate();
  }, [productos.length, puede]);

  const agregarProductoFactura = (producto: Producto) => {
    if (cantidadMaxima(producto) < 1) return;
    setCreateLineas(actuales => {
      if (producto.tipo === 'Producto' && actuales.some(linea => linea.productoId === producto.id)) return actuales;
      const nueva = lineaFacturaVacia();
      return [...actuales, {
        ...nueva,
        productoId: producto.id,
        precioUnitario: String(producto.tipo === 'Servicio' ? producto.precio_venta : precioSugeridoInterno(1, producto.precio_venta, costoMinimoDe(producto))),
      }];
    });
  };

  const seleccionarProductoFactura = (value: string) => {
    const id = Number(value);
    const producto = productosActivos.find((item) => item.id === id);
    if (!producto) return;
    agregarProductoFactura(producto);
    setProductoAgregarId('');
  };

  const handleCantidadFactura = (key: number, cantidad: string) => {
    setCreateLineas(actuales => actuales.map(linea => {
      if (linea.key !== key) return linea;
      const producto = linea.productoId === '' ? undefined : productos.find(item => item.id === linea.productoId);
      const maximo = cantidadMaxima(producto);
      const numero = Math.min(maximo, Math.max(1, Math.floor(Number(cantidad) || 1)));
      const cantidadSegura = cantidad === '' ? '' : String(numero);
      return {
        ...linea,
        cantidad: cantidadSegura,
        precioUnitario: producto ? String(precioSugeridoInterno(numero, producto.precio_venta, costoMinimoDe(producto))) : linea.precioUnitario,
      };
    }));
  };

  const handlePrecioFactura = (key: number, precio: string) => {
    setCreateLineas(actuales => actuales.map(linea => linea.key === key ? { ...linea, precioUnitario: precio } : linea));
  };

  const handleDescripcionFactura = (key: number, descripcionLinea: string) => {
    setCreateLineas(actuales => actuales.map(linea => linea.key === key ? { ...linea, descripcionLinea } : linea));
  };

  const createSubtotal = useMemo(() => createLineas.reduce(
    (total, linea) => total + (Number(linea.cantidad) || 0) * (Number(linea.precioUnitario) || 0), 0
  ), [createLineas]);
  const createItbis = createAplicaItbis ? calcularItbis(createSubtotal) : 0;
  const createTotal = createSubtotal + createItbis;

  const handleSubmitCreate = async () => {
    setCreateError(null);
    if (!createFecha) {
      setCreateError('Selecciona la fecha de la factura.');
      return;
    }
    if (createFechaVencimiento && createFechaVencimiento < createFecha) {
      setCreateError('El vencimiento no puede ser anterior a la factura.');
      return;
    }
    if (createLineas.length === 0 || createLineas.some(linea => linea.productoId === '' || !Number.isInteger(Number(linea.cantidad)) || Number(linea.cantidad) <= 0)) {
      setCreateError('Completa cada línea con un producto o servicio y una cantidad entera mayor que cero.');
      return;
    }
    const productosFisicos = createLineas.filter(l => productos.find(p => p.id === l.productoId)?.tipo === 'Producto').map(l => l.productoId);
    if (new Set(productosFisicos).size !== productosFisicos.length) {
      setCreateError('Cada producto físico debe aparecer una sola vez. Ajusta la cantidad en su misma línea.');
      return;
    }
    const precioInvalido = createLineas.find(linea => {
      const producto = productos.find(item => item.id === linea.productoId);
      const precio = Number(linea.precioUnitario);
      return !producto || !Number.isFinite(precio) || precio < 0 || (producto.tipo === 'Producto' && (precio < costoMinimoDe(producto) || precio > producto.precio_venta));
    });
    if (precioInvalido) {
      const producto = productos.find(item => item.id === precioInvalido.productoId);
      setCreateError(producto?.tipo === 'Servicio'
        ? `El precio de ${producto.nombre} debe ser igual o mayor que ${formatearMoneda(0)}.`
        : `El precio de ${producto?.nombre ?? 'la línea'} debe estar entre ${formatearMoneda(costoMinimoDe(producto))} y ${formatearMoneda(producto?.precio_venta ?? 0)}.`);
      return;
    }
    const items = createLineas
      .filter(linea => linea.productoId !== '' && Number(linea.cantidad) > 0)
      .map(linea => ({
        producto_id: linea.productoId as number,
        cantidad: Math.floor(Number(linea.cantidad)),
        precio_unitario_historico: Number(linea.precioUnitario) || 0,
        descripcion_linea: linea.descripcionLinea.trim() || null,
      }));
    if (items.length === 0) {
      setCreateError('Agrega al menos un producto o servicio con cantidad mayor a cero.');
      return;
    }
    const nombreNormalizado = createNombre.trim().toLocaleLowerCase('es');
    const telefonoNormalizado = createTelefono.replace(/\D/g, '');
    const clienteExistente = nombreNormalizado && telefonoNormalizado
      ? clientes.find(cliente =>
          cliente.nombre.trim().toLocaleLowerCase('es') === nombreNormalizado
          && cliente.telefono.replace(/\D/g, '') === telefonoNormalizado
        )
      : clientes.find(c => c.nombre === 'Cliente sin especificar');
    setCreateBusy(true);
    const { numero, error } = await StorageManager.crearFacturaPos({
      clienteId: clienteExistente?.id,
      nombre: createNombre.trim() || undefined,
      telefono: createTelefono.trim() || undefined,
      fecha: createFecha,
      observaciones: createObservaciones.trim() || undefined,
      fechaVencimiento: createFechaVencimiento || undefined,
      condicionesPago: createCondicionesPago.trim() || undefined,
      aplicaItbis: createAplicaItbis,
      items,
    });
    setCreateBusy(false);
    if (error) {
      setCreateError(error);
      return;
    }
    removeCommercialDocumentDraft(createDraftKey);
    setPendingCreateDraft(null);
    setIsCreateOpen(false);
    pendingFacturaNumeroRef.current = numero ?? null;
    onRefreshData();
  };

  useEffect(() => {
    const numeroPendiente = pendingFacturaNumeroRef.current
      ?? window.sessionStorage.getItem('pymex_abrir_factura_numero');
    if (!numeroPendiente) return;
    const factura = facturas.find(f => f.numero_factura === numeroPendiente);
    if (!factura) return;
    pendingFacturaNumeroRef.current = null;
    window.sessionStorage.removeItem('pymex_abrir_factura_numero');
    setSelectedFactura(factura);
    setEstadoError(null);
    setPdfError(null);
    setFormMonto(String(factura.saldo_pendiente ?? factura.total));
    setFormMetodo('Efectivo');
    setFormFechaPago(fechaLocalISO());
    setFormObsPago('');
    setFormReferenciaPago('');
    setFormDescripcionMetodo('');
    setPagoError(null);
    setIsDetailOpen(true);
    window.setTimeout(() => {
      const btn = imprimirTicketBtnRef.current;
      if (btn) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        btn.focus();
      } else {
        document.getElementById('factura-registro-pago')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
  }, [facturas]);

  const ejecutarAccionFactura = async (motivo: string) => {
    if (!facturaAccion) return;
    setAccionBusy(true); setAccionError(null); setEstadoError(null);
    const { factura, tipo } = facturaAccion;
    const { error } = tipo === 'anular'
      ? await StorageManager.anularFactura(factura.id, motivo)
      : await StorageManager.archivarFactura(factura.id, tipo === 'archivar', motivo);
    setAccionBusy(false);
    if (error) {
      setAccionError(error);
      return;
    }
    setFacturaAccion(null);
    await onRefreshData();
    if (tipo !== 'anular') setIsDetailOpen(false);
  };

  const limpiarFormPago = () => {
    setFormMonto('');
    setFormMetodo('Efectivo');
    setFormFechaPago('');
    setFormObsPago('');
    setPagoError(null);
  };

  const abrirFactura = (factura: Factura, cobrar = false) => {
    setSelectedFactura(factura);
    setEstadoError(null);
    setPdfError(null);
    limpiarFormPago();
    setFormFechaPago(fechaLocalISO());
    if (cobrar) {
      setFormMonto(String(factura.saldo_pendiente ?? factura.total));
    }
    setIsDetailOpen(true);
    if (cobrar) {
      window.setTimeout(() => document.getElementById('factura-registro-pago')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    }
  };

  const handleRegistrarPago = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facturaActual) return;
    setPagoError(null);

    const monto = Number(formMonto);
    if (!formMonto || Number.isNaN(monto) || monto <= 0) {
      setPagoError('Ingresa un monto válido, mayor que cero.');
      return;
    }
    if (monto > saldoPendientePago) {
      setPagoError(`El pago no puede superar el saldo pendiente de ${formatearMoneda(saldoPendientePago)}.`);
      return;
    }
    if (!formFechaPago) {
      setPagoError('La fecha del pago es obligatoria.');
      return;
    }
    if (formFechaPago > fechaLocalISO()) {
      setPagoError('La fecha del pago no puede ser futura.');
      return;
    }
    if (formFechaPago < facturaActual.fecha) {
      setPagoError('La fecha del pago no puede ser anterior a la factura.');
      return;
    }
    if ((formMetodo === 'Transferencia' || formMetodo === 'Tarjeta') && !formReferenciaPago.trim()) {
      setPagoError('La referencia del pago es obligatoria.');
      return;
    }
    if (formMetodo === 'Otro' && !formDescripcionMetodo.trim()) {
      setPagoError('Describe el método de pago utilizado.');
      return;
    }

    setPagoBusy(true);
    const { error } = await StorageManager.registrarPagoFactura({
      facturaId: facturaActual.id,
      monto,
      metodoPago: formMetodo,
      fecha: formFechaPago,
      observaciones: formObsPago.trim() || undefined,
      referencia: formReferenciaPago.trim() || undefined,
      descripcionMetodo: formDescripcionMetodo.trim() || undefined,
    });

    if (error) {
      setPagoBusy(false);
      setPagoError(error);
      return;
    }
    limpiarFormPago();
    await onRefreshData();
    setPagoBusy(false);
  };

  const handleEliminarPago = async (pago: FacturaPago) => {
    setPagoError(null);
    const ok = await confirm({
      title: 'Anular pago',
      message: (
        <>
          El abono de <strong className="text-txt-primary">{formatearMoneda(pago.monto)}</strong> quedará anulado y se conservará en el historial. ¿Deseas continuar?
        </>
      ),
      confirmLabel: 'Sí, anular',
      cancelLabel: 'Cancelar',
      tone: 'danger',
    });
    if (!ok) return;

    const motivo = window.prompt('Indica el motivo de la anulación del pago:')?.trim() ?? '';
    if (motivo.length < 3) {
      setPagoError('Debes indicar un motivo de al menos 3 caracteres.');
      return;
    }
    const { error } = await StorageManager.eliminarPagoFactura(pago.id, motivo);
    if (error) {
      setPagoError(error);
      return;
    }
    onRefreshData();
  };

  const nombreCliente = (cli: Cliente | undefined) =>
    !cli || cli.nombre === 'Cliente sin especificar' ? 'Consumidor final' : cli.nombre;

  const buildPdfDataFromFactura = (factura: Factura): CotizacionPdfData => {
    const cli = clientes.find(c => c.id === factura.cliente_id);
    const dets = detalles.filter(d => d.factura_id === factura.id);
    return {
      numero: factura.numero_factura,
      fecha: factura.fecha,
      clienteNombre: cli?.nombre ?? '',
      clienteTelefono: cli?.telefono ?? '',
      clienteRnc: cli?.rnc,
      clienteContacto: cli?.persona_contacto,
      clienteCorreo: cli?.correo,
      clienteDireccion: cli?.direccion,
      items: dets.map(d => {
        const p = productos.find(pr => pr.id === d.producto_id);
        return {
          codigo: p?.codigo,
          nombre: d.nombre_historico || p?.nombre || 'Producto',
          descripcion: d.descripcion_linea,
          cantidad: d.cantidad,
          precioUnitario: d.precio_unitario_historico,
          subtotal: d.subtotal_linea,
          esServicio: p?.tipo === 'Servicio',
        };
      }),
      subtotal: factura.subtotal,
      aplicaItbis: factura.aplica_itbis,
      itbis: factura.itbis,
      total: factura.total,
      pagado: factura.pagado ?? 0,
      saldoPendiente: factura.saldo_pendiente ?? factura.total,
      observaciones: factura.observaciones,
      fechaVencimiento: factura.fecha_vencimiento,
      condicionesPago: factura.condiciones_pago,
      empresaNombre: perfil.empresaNombre || 'Factura',
      empresaLogoUrl: perfil.empresaLogoUrl,
      empresaRazonSocial: perfil.empresaDatos?.razon_social,
      empresaRnc: perfil.empresaDatos?.rnc,
      empresaTelefono: perfil.empresaDatos?.telefono,
      empresaCorreo: perfil.empresaDatos?.correo,
      empresaDireccion: perfil.empresaDatos?.mostrar_direccion_documentos ? perfil.empresaDatos.direccion : null,
      empresaMensaje: perfil.empresaDatos?.mensaje_documentos,
      empresaTema: perfil.empresaTema,
      estadoDocumento: factura.estado,
      tipoDocumento: 'Factura',
    };
  };

  const buildTicketDataFromFactura = (factura: Factura): TicketTermicoData | null => {
    const documento = buildPdfDataFromFactura(factura);
    if (!documento.numero || documento.items.length === 0) return null;

    let hora = '';
    if (factura.creado_en) {
      const creado = new Date(factura.creado_en);
      if (!Number.isNaN(creado.getTime())) {
        hora = creado.toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' });
      }
    }

    return {
      comercio: {
        nombre: perfil.empresaNombre || 'Tu empresa',
        logoSrc: perfil.empresaLogoUrl || undefined,
        rnc: perfil.empresaDatos?.rnc || undefined,
        telefono: perfil.empresaDatos?.telefono || undefined,
        whatsapp: perfil.empresaDatos?.whatsapp || undefined,
        direccion: perfil.empresaDatos?.mostrar_direccion_documentos ? perfil.empresaDatos.direccion || undefined : undefined,
      },
      numero: documento.numero,
      fecha: documento.fecha,
      hora: hora || undefined,
      cliente: {
        nombre: documento.clienteNombre || '—',
        telefono: documento.clienteTelefono || undefined,
      },
      items: documento.items.map((item) => ({
        nombre: item.nombre,
        cantidad: item.cantidad,
        precioUnitario: item.precioUnitario,
        importe: item.subtotal,
        esServicio: item.esServicio,
        descripcion: item.descripcion,
      })),
      subtotal: documento.subtotal,
      aplicaItbis: documento.aplicaItbis,
      itbis: documento.itbis,
      total: documento.total,
      pagado: documento.pagado,
      saldoPendiente: documento.saldoPendiente,
      mensajeAgradecimiento: perfil.empresaDatos?.mensaje_documentos || undefined,
    };
  };

  const handleAbrirTicket = (factura: Factura) => {
    const data = buildTicketDataFromFactura(factura);
    if (!data) {
      setTicketError('No se puede generar el ticket: la factura no tiene ítems registrados.');
      return;
    }
    setTicketError(null);
    setTicketPreviewData(data);
  };

  const handleCerrarTicket = () => {
    if (isPrintingTicket) return;
    setTicketPreviewData(null);
  };

  const esperarRecursosVisualesTicket = async () => {
    const ticket = document.getElementById('ticket-termico');
    if (!ticket) return;
    const imagenes = Array.from(ticket.querySelectorAll('img'));

    await Promise.all(imagenes.map(async (imagen) => {
      if (!imagen.complete) {
        await new Promise<void>((resolve) => {
          const terminar = () => {
            imagen.removeEventListener('load', terminar);
            imagen.removeEventListener('error', terminar);
            resolve();
          };
          imagen.addEventListener('load', terminar, { once: true });
          imagen.addEventListener('error', terminar, { once: true });
        });
      }
      if (imagen.naturalWidth > 0 && typeof imagen.decode === 'function') {
        try {
          await imagen.decode();
        } catch {
          /* decodificación fallida = se trata como logo no disponible */
        }
      }
    }));

    await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
  };

  const handleImprimirTicket = async () => {
    if (!ticketPreviewData || printingTicketRef.current) return;

    printingTicketRef.current = true;
    setIsPrintingTicket(true);
    const liberarImpresion = () => {
      window.removeEventListener('afterprint', liberarImpresion);
      afterPrintListenerRef.current = null;
      printingTicketRef.current = false;
      setIsPrintingTicket(false);
    };

    try {
      await esperarRecursosVisualesTicket();
      afterPrintListenerRef.current = liberarImpresion;
      window.addEventListener('afterprint', liberarImpresion, { once: true });
      window.print();
    } catch {
      window.removeEventListener('afterprint', liberarImpresion);
      afterPrintListenerRef.current = null;
      liberarImpresion();
    }
  };

  const handleDescargarPdf = async (data: CotizacionPdfData) => {
    setPdfError(null);
    setPdfBusy(true);
    try {
      const { doc, fileName } = await construirCotizacionPdf(data);
      doc.save(fileName);
    } catch {
      setPdfError('No se pudo generar el PDF. Inténtalo de nuevo.');
    } finally {
      setPdfBusy(false);
    }
  };

  const handleEnviarWhatsApp = async (factura: Factura) => {
    setPdfError(null);
    const waWindow = window.open('', '_blank');

    const cli = clientes.find(c => c.id === factura.cliente_id);
    const data = buildPdfDataFromFactura(factura);
    setPdfBusy(true);
    try {
      const { doc, fileName } = await construirCotizacionPdf(data);
      doc.save(fileName);
      const tel = (cli?.telefono ?? '').replace(/\D/g, '');
      const texto = encodeURIComponent(textoWhatsApp(data));
      const url = tel ? `https://wa.me/${tel}?text=${texto}` : `https://wa.me/?text=${texto}`;
      if (waWindow) waWindow.location.href = url;
      else window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      if (waWindow) waWindow.close();
      setPdfError('No se pudo generar el PDF para enviar. Inténtalo de nuevo.');
    } finally {
      setPdfBusy(false);
    }
  };

  const columns: ColumnDef<Factura>[] = [
    {
      key: 'numero_factura',
      label: 'Nº Factura',
      render: (row) => <span className="font-mono text-xs text-primary font-bold">{row.numero_factura}</span>,
      sortable: true,
    },
    {
      key: 'fecha',
      label: 'Fecha',
      render: (row) => (
        <span className="text-xs text-txt-secondary font-mono flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 text-txt-secondary" />
          {row.fecha}
        </span>
      ),
      sortable: true,
    },
    {
      key: 'cliente_id',
      label: 'Cliente',
      sortValue: row => clientes.find(cliente => cliente.id === row.cliente_id)?.nombre ?? '',
      render: (row) => {
        const cli = clientes.find(c => c.id === row.cliente_id);
        return (
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-primary" />
            <span className="font-semibold text-txt-primary">{nombreCliente(cli)}</span>
          </div>
        );
      },
      sortable: true,
    },
    {
      key: 'total',
      label: 'Total',
      render: (row) => <span className="font-mono text-sm font-bold text-primary">{formatearMoneda(row.total)}</span>,
      sortable: true,
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) => <BadgeEstado estadoValor={row.estado} />,
      sortable: true,
    },
    {
      key: 'estado_pago',
      label: 'Estado de Pago',
      render: (row) =>
        row.estado === 'Anulada' ? (
          <span className="text-xs text-txt-secondary">—</span>
        ) : (
          <BadgeEstado estadoValor={estadoPagoDe(row)} mapeoColores={COLORES_ESTADO_PAGO} />
        ),
      sortable: false,
    },
    {
      key: 'seguimiento',
      label: 'Seguimiento',
      render: (row) => puede('facturas.registrar_pago') && row.estado === 'Emitida' && (row.saldo_pendiente ?? row.total) > 0 ? (
        <button type="button" onClick={() => abrirFactura(row, true)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/15">
          <DollarSign className="h-3.5 w-3.5" /> Registrar pago
        </button>
      ) : (
        <span className="text-xs font-semibold text-txt-secondary">{row.estado === 'Emitida' && estadoPagoDe(row) === 'Pagada' ? 'Saldada' : '—'}</span>
      ),
      sortable: false,
    },
  ];

  const closeCreate = useCallback(() => {
    if (!pendingCreateDraft) {
      if (hasMeaningfulCommercialDraft(currentCreateDraft)) saveCommercialDocumentDraft(createDraftKey, currentCreateDraft);
      else removeCommercialDocumentDraft(createDraftKey);
    }
    setIsCreateOpen(false);
  }, [pendingCreateDraft, createDraftKey, currentCreateDraft]);
  const closeDetail = useCallback(() => { setTicketPreviewData(null); setIsDetailOpen(false); }, []);
  const observationLine = createLineas.find(line => line.key === observationLineKey);
  const observationProduct = observationLine?.productoId === '' ? undefined : productos.find(producto => producto.id === observationLine?.productoId);
  const closeObservation = useCallback(() => setObservationLineKey(null), []);
  const { dialogRef: createModalRef } = useModalDialog(closeCreate, isCreateOpen && !createBusy && observationLineKey === null);
  const { dialogRef: detailModalRef } = useModalDialog(closeDetail, isDetailOpen && !facturaAccion);

  return (
    <div id={id || 'facturas-view'} className="space-y-6">
      {confirmDialog}
      <ReasonDialog
        open={Boolean(facturaAccion)}
        title={facturaAccion?.tipo === 'anular' ? 'Anular factura' : facturaAccion?.tipo === 'archivar' ? 'Archivar factura anulada' : 'Restaurar factura archivada'}
        description={facturaAccion?.tipo === 'anular' ? 'Se repondrá el inventario, los cobros quedarán anulados en el historial y los anticipos volverán a estar disponibles.' : 'La factura y todo su historial se conservarán. Esta acción quedará registrada en auditoría.'}
        confirmLabel={facturaAccion?.tipo === 'anular' ? 'Anular factura' : facturaAccion?.tipo === 'archivar' ? 'Archivar' : 'Restaurar'}
        tone={facturaAccion?.tipo === 'anular' ? 'danger' : 'primary'} busy={accionBusy} error={accionError}
        onCancel={() => { if (!accionBusy) setFacturaAccion(null); }} onConfirm={ejecutarAccionFactura}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Facturación</h1>
          <p className="text-xs text-txt-secondary">
            Crea y administra facturas no fiscales, pagos y saldos pendientes.
          </p>
        </div>
        {puede('facturas.crear') && (
          <button
            type="button"
            onClick={handleOpenCreate}
            disabled={productosActivos.length === 0}
            className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-colors shrink-0"
            title={productosActivos.length === 0 ? 'Debe registrar primero productos o servicios activos.' : undefined}
          >
            <Plus className="w-4 h-4" /> Nueva factura
          </button>
        )}
      </div>

      {estadoError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex gap-3" role="alert">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{estadoError}</p>
        </div>
      )}

      <div className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs font-semibold text-txt-secondary">Filtrar por estado de pago</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Estado de pago">
          {(['Todas', 'Pendiente', 'Parcial', 'Vencida', 'Pagada', 'Sin saldo'] as FiltroEstadoPago[]).map(estado => (
            <button
              key={estado}
              type="button"
              onClick={() => setFiltroEstadoPago(estado)}
              aria-pressed={filtroEstadoPago === estado}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                filtroEstadoPago === estado
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-gray-50 text-txt-secondary hover:bg-primary/5 hover:text-primary-dark'
              }`}
            >
              {estado}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-txt-secondary"><input type="checkbox" checked={mostrarArchivadas} onChange={event => setMostrarArchivadas(event.target.checked)} /> Ver solo archivadas</label>
      </div>

      <DataTable
        columnas={columns}
        filas={facturasFiltradas}
        paginacionConfig={{ pageSize: 8 }}
        onView={(row) => abrirFactura(row)}
        onRowClick={(row) => abrirFactura(row)}
        getRowClickLabel={(row) => `Abrir factura ${row.numero_factura}`}
        emptyMessage={filtroEstadoPago === 'Todas'
          ? 'No hay facturas emitidas todavía.'
          : `No hay facturas con estado de pago ${filtroEstadoPago.toLowerCase()}.`}
        cardGridClassName="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-50/40"
        renderCard={(row) => {
          const cli = clientes.find(c => c.id === row.cliente_id);
          return (
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-bold text-primary">{row.numero_factura}</span>
                <div className="flex items-center gap-1.5">
                  {row.estado !== 'Anulada' && <BadgeEstado estadoValor={estadoPagoDe(row)} mapeoColores={COLORES_ESTADO_PAGO} />}
                  <BadgeEstado estadoValor={row.estado} />
                </div>
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <User className="w-3.5 h-3.5 shrink-0 text-primary" />
                <span className="truncate text-sm font-semibold text-txt-primary">
                  {nombreCliente(cli)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-2">
                <span className="flex min-w-0 items-center gap-1 font-mono text-xs text-txt-secondary">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{row.fecha}</span>
                </span>
                <span className="shrink-0 font-mono text-base font-bold tabular-nums text-primary">{formatearMoneda(row.total)}</span>
              </div>
              {puede('facturas.registrar_pago') && row.estado === 'Emitida' && (row.saldo_pendiente ?? row.total) > 0 && (
                <button type="button" onClick={() => abrirFactura(row, true)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary/10 px-3 py-2 text-xs font-bold text-primary hover:bg-primary/15">
                  <DollarSign className="h-3.5 w-3.5" /> Registrar pago
                </button>
              )}
            </div>
          );
        }}
      />

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Nueva factura">
          <div className="flex min-h-full items-start justify-center p-3 sm:items-center sm:p-4">
            <div ref={createModalRef} className="my-3 flex w-full max-w-3xl flex-col rounded-2xl border border-gray-100 bg-white shadow-xl sm:my-8 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-hidden">
              <div className="flex items-center justify-between rounded-t-2xl border-b border-gray-100 bg-gray-50 px-6 py-4 shrink-0">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-primary" />
                  <h2 className="text-base font-bold text-txt-primary">Nueva factura</h2>
                </div>
                <button type="button" onClick={closeCreate} disabled={createBusy} aria-label="Cerrar" className="text-txt-secondary hover:text-txt-primary disabled:opacity-50">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-5 p-6 overflow-y-auto flex-1">
                {pendingCreateDraft && (
                  <DocumentDraftRecovery
                    savedAt={pendingCreateDraft.savedAt}
                    onRecover={recoverCreateDraft}
                    onDiscard={discardCreateDraft}
                  />
                )}
                {createDraftNotice && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs font-medium text-blue-900" role="status">
                    {createDraftNotice}
                  </div>
                )}
                <fieldset disabled={Boolean(pendingCreateDraft)} className="contents">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="factura-cliente-nombre" className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Nombre del cliente</label>
                    <ClientAutocomplete
                      id="factura-cliente-nombre"
                      autoFocus
                      value={createNombre}
                      clients={clientes}
                      onChange={setCreateNombre}
                      onSelect={(cliente) => {
                        setCreateNombre(cliente.nombre);
                        setCreateTelefono(cliente.telefono);
                      }}
                      placeholder="Escribe o busca un cliente (opcional)…"
                    />
                  </div>
                  <div>
                    <label htmlFor="factura-cliente-telefono" className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Teléfono</label>
                    <input id="factura-cliente-telefono" type="tel" value={createTelefono} onChange={event => setCreateTelefono(event.target.value)} placeholder="Opcional" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="factura-fecha" className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Fecha</label>
                    <input id="factura-fecha" type="date" required value={createFecha} onChange={event => setCreateFecha(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="factura-vencimiento" className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Vencimiento</label>
                    <input id="factura-vencimiento" type="date" min={createFecha} value={createFechaVencimiento} onChange={event => setCreateFechaVencimiento(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="factura-condiciones" className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Condiciones de pago</label>
                    <input id="factura-condiciones" value={createCondicionesPago} onChange={event => setCreateCondicionesPago(event.target.value)} maxLength={200} placeholder="Contado, crédito a 30 días…" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                    <div className="mb-3 flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Package className="h-4 w-4" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-txt-primary">Agregar productos y servicios</span><span className="block text-[11px] text-txt-secondary">Cada servicio seleccionado crea un concepto independiente con su propia observación.</span></span>{createLineas.length > 0 && <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-white">{createLineas.length}</span>}</div>
                    <SearchSelect
                      ariaLabel="Buscar producto o servicio para agregar"
                      value={productoAgregarId === '' ? '' : String(productoAgregarId)}
                      onChange={seleccionarProductoFactura}
                      placeholder="Buscar producto o servicio…"
                      noResultsLabel="No encontramos productos disponibles con esa búsqueda."
                      hideDisabledOptions
                      options={productosActivos.map(producto => {
                        const agregado = createLineas.some(linea => linea.productoId === producto.id);
                        const disponible = producto.stock_disponible ?? producto.cantidad_disponible;
                        const sinStock = producto.tipo === 'Producto' && disponible < 1;
                        return {
                          value: String(producto.id),
                          label: `${producto.codigo} · ${producto.nombre}`,
                          description: `${producto.categoria || producto.tipo}${producto.tipo === 'Producto' ? ` · ${disponible} disponibles` : ''} · ${formatearMoneda(producto.precio_venta)}`,
                          searchText: `${producto.codigo} ${producto.nombre} ${producto.categoria || ''} ${producto.tipo}`,
                          disabled: (producto.tipo === 'Producto' && agregado) || sinStock,
                        };
                      })}
                    />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-txt-secondary">Detalle de la factura</h3>
                    {createLineas.length === 0 && <div className="rounded-xl border border-dashed border-gray-200 px-4 py-7 text-center text-xs text-txt-secondary">Agrega al menos un producto o servicio.</div>}
                    {createLineas.map(linea => {
                      const producto = productos.find(item => item.id === linea.productoId);
                      return (
                        <div key={linea.key} className="grid grid-cols-1 items-center gap-2 rounded-xl border border-gray-100 bg-gray-50/60 p-3 sm:grid-cols-[1fr_72px_120px_auto]">
                          <div className="min-w-0"><p className="truncate text-xs font-bold text-txt-primary">{producto?.nombre}</p><p className="truncate text-[11px] text-txt-secondary">{producto?.codigo} · {producto?.categoria || producto?.tipo}</p></div>
                          <label><span className="sr-only">Cantidad de {producto?.nombre}</span><input type="number" min={1} max={producto?.tipo === 'Producto' ? cantidadMaxima(producto) : undefined} step={1} value={linea.cantidad} onChange={event => handleCantidadFactura(linea.key, event.target.value)} aria-label={`Cantidad de ${producto?.nombre}`} title={producto?.tipo === 'Producto' ? `Máximo permitido: ${cantidadMaxima(producto)}` : undefined} className="w-full rounded-lg border border-gray-200 px-2 py-2 text-xs" /></label>
                          <label><span className="block text-[9px] uppercase text-txt-secondary">Precio acordado</span><input type="number" min={costoMinimoDe(producto)} max={producto?.tipo === 'Producto' ? producto.precio_venta : undefined} step="0.01" value={linea.precioUnitario} onChange={event => handlePrecioFactura(linea.key, event.target.value)} aria-label={`Precio acordado de ${producto?.nombre}`} className="mt-0.5 w-full rounded-lg border border-gray-200 bg-white px-2 py-2 font-mono text-xs font-bold" /><span className="mt-1 block text-[9px] text-txt-secondary">{producto?.tipo === 'Servicio' ? `Precio libre · referencia ${formatearMoneda(producto.precio_venta)}` : `Mín. ${formatearMoneda(costoMinimoDe(producto))} · Normal ${formatearMoneda(producto?.precio_venta ?? 0)}`}</span></label>
                          <button type="button" onClick={() => setCreateLineas(actuales => actuales.filter(item => item.key !== linea.key))} className="rounded-lg p-2 text-txt-secondary hover:bg-rose-50 hover:text-danger" aria-label={`Quitar ${producto?.nombre}`}><Trash2 className="h-4 w-4" /></button>
                          {producto && <LineObservationButton value={linea.descripcionLinea} itemName={producto.nombre} onClick={() => setObservationLineKey(linea.key)} className="w-full sm:col-span-4" />}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex flex-col gap-3 border-t border-gray-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-txt-primary">
                      <input type="checkbox" checked={createAplicaItbis} onChange={e => setCreateAplicaItbis(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                      Aplicar ITBIS (18%)
                    </label>
                    <div className="min-w-48 space-y-1 text-xs">
                      <div className="flex justify-between gap-6"><span className="text-txt-secondary">Subtotal</span><span className="font-mono">{formatearMoneda(createSubtotal)}</span></div>
                      {createAplicaItbis && <div className="flex justify-between gap-6"><span className="text-txt-secondary">ITBIS (18%)</span><span className="font-mono">{formatearMoneda(createItbis)}</span></div>}
                      <div className="flex justify-between gap-6 text-base font-bold text-primary"><span>Total</span><span className="font-mono">{formatearMoneda(createTotal)}</span></div>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="factura-create-observaciones" className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Observaciones (opcional)</label>
                  <textarea id="factura-create-observaciones" value={createObservaciones} onChange={event => setCreateObservaciones(event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                </div>

                {createError && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{createError}</div>}

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button type="button" onClick={closeCreate} disabled={createBusy} className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50">Cancelar</button>
                  <button type="button" onClick={handleSubmitCreate} disabled={createBusy} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-primary-dark disabled:opacity-60">
                    {createBusy ? 'Generando…' : 'Generar factura'}
                  </button>
                </div>
                </fieldset>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDetailOpen && selectedFactura && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Detalle de factura">
          <div className="flex min-h-full items-start justify-center sm:items-center p-3 sm:p-4">
            <div ref={detailModalRef} className="bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-gray-100 flex flex-col my-3 sm:my-8 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" />
                <h2 className="text-base font-bold text-txt-primary">
                  Factura: {selectedFactura.numero_factura}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTicketPreviewData(null);
                  setIsDetailOpen(false);
                }}
                className="text-txt-secondary hover:text-txt-primary font-semibold text-lg"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Cliente</p>
                  <p className="text-sm font-bold text-txt-primary mt-1">
                    {nombreCliente(clientes.find(c => c.id === selectedFactura.cliente_id))}
                  </p>
                  <p className="text-xs text-txt-secondary">
                    {clientes.find(c => c.id === selectedFactura.cliente_id)?.telefono || ''}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Fecha</p>
                  <p className="text-sm font-bold text-txt-primary mt-1">{selectedFactura.fecha}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Estado</p>
                  <div className="mt-1">
                    <BadgeEstado estadoValor={selectedFactura.estado} />
                  </div>
                </div>
                {facturaActual && facturaActual.estado !== 'Anulada' && (
                  <div>
                    <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Estado de Pago</p>
                    <div className="mt-1">
                      <BadgeEstado estadoValor={estadoPagoDe(facturaActual)} mapeoColores={COLORES_ESTADO_PAGO} />
                    </div>
                    {(facturaActual.saldo_pendiente ?? facturaActual.total) > 0 && (
                      <p className="mt-1 text-xs font-mono text-txt-secondary">
                        Saldo: {formatearMoneda(facturaActual.saldo_pendiente ?? facturaActual.total)}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-txt-primary uppercase tracking-wider">Desglose de Ítems</h3>
                <div className="hidden sm:block border border-gray-100 rounded-xl overflow-hidden bg-white">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 font-semibold text-txt-secondary uppercase tracking-wider">
                        <th className="px-4 py-3">Producto</th>
                        <th className="px-4 py-3">Código</th>
                        <th className="px-4 py-3 text-right">Cantidad</th>
                        <th className="px-4 py-3 text-right">P. Unitario</th>
                        <th className="px-4 py-3 text-right">Subtotal Línea</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium">
                      {activeDetails.map(d => {
                        const p = productos.find(pr => pr.id === d.producto_id);
                        return (
                          <tr key={d.id} className="text-txt-primary">
                            <td className="px-4 py-3 font-semibold"><span>{d.nombre_historico || p?.nombre || 'Producto'}</span>{d.descripcion_linea && <span className="mt-1 block max-w-xs whitespace-pre-wrap text-[11px] font-normal text-txt-secondary">{d.descripcion_linea}</span>}</td>
                            <td className="px-4 py-3 font-mono text-txt-secondary">{p ? p.codigo : '#'}</td>
                            <td className="px-4 py-3 text-right font-mono">{d.cantidad} {p?.tipo === 'Servicio' ? 'serv.' : 'und.'}</td>
                            <td className="px-4 py-3 text-right font-mono">{formatearMoneda(d.precio_unitario_historico)}</td>
                            <td className="px-4 py-3 text-right font-mono font-bold text-primary">{formatearMoneda(d.subtotal_linea)}</td>
                          </tr>
                        );
                      })}
                      <tr className="bg-gray-50/50">
                        <td colSpan={3} />
                        <td className="px-4 py-3 text-right font-bold text-txt-secondary uppercase tracking-wider">Subtotal:</td>
                        <td className="px-4 py-3 text-right font-bold text-txt-primary font-mono">{formatearMoneda(selectedFactura.subtotal)}</td>
                      </tr>
                      {selectedFactura.aplica_itbis && <tr className="bg-gray-50/50">
                        <td colSpan={3} />
                        <td className="px-4 py-3 text-right font-bold text-txt-secondary uppercase tracking-wider">ITBIS (18%):</td>
                        <td className="px-4 py-3 text-right font-bold text-txt-primary font-mono">{formatearMoneda(selectedFactura.itbis)}</td>
                      </tr>}
                      <tr className="bg-gray-50/80 font-bold text-sm">
                        <td colSpan={3} />
                        <td className="px-4 py-3 text-right text-primary uppercase tracking-wider">Total General:</td>
                        <td className="px-4 py-3 text-right text-primary font-mono">{formatearMoneda(selectedFactura.total)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="sm:hidden space-y-2">
                  {activeDetails.map(d => {
                    const p = productos.find(pr => pr.id === d.producto_id);
                    return (
                      <div key={d.id} className="rounded-xl border border-gray-100 bg-white p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-txt-primary">{d.nombre_historico || p?.nombre || 'Producto'}</p>
                          <span className="shrink-0 font-mono text-[11px] text-txt-secondary">{p ? p.codigo : '#'}</span>
                        </div>
                        <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Cantidad</p>
                            <p className="mt-0.5 font-mono font-medium text-txt-primary">{d.cantidad} {p?.tipo === 'Servicio' ? 'serv.' : 'und.'}</p>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">P. Unit.</p>
                            <p className="mt-0.5 font-mono font-medium text-txt-primary">{formatearMoneda(d.precio_unitario_historico)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Subtotal</p>
                            <p className="mt-0.5 font-mono font-bold text-primary">{formatearMoneda(d.subtotal_linea)}</p>
                          </div>
                        </div>
                        {d.descripcion_linea && <p className="mt-2 whitespace-pre-wrap text-xs text-txt-secondary">{d.descripcion_linea}</p>}
                      </div>
                    );
                  })}
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-txt-secondary">Subtotal</span>
                      <span className="font-mono font-bold text-txt-primary">{formatearMoneda(selectedFactura.subtotal)}</span>
                    </div>
                    {selectedFactura.aplica_itbis && <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-txt-secondary">ITBIS (18%)</span>
                      <span className="font-mono font-bold text-txt-primary">{formatearMoneda(selectedFactura.itbis)}</span>
                    </div>}
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold uppercase tracking-wider text-primary">Total</span>
                      <span className="font-mono font-bold text-primary">{formatearMoneda(selectedFactura.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {(selectedFactura.fecha_vencimiento || selectedFactura.condiciones_pago) && (
                <div className="grid gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4 sm:grid-cols-2">
                  <div><p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Vencimiento</p><p className="mt-1 text-sm font-bold text-txt-primary">{selectedFactura.fecha_vencimiento || 'Sin fecha definida'}</p></div>
                  <div><p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Condiciones de pago</p><p className="mt-1 text-sm font-medium text-txt-primary">{selectedFactura.condiciones_pago || 'Sin condiciones definidas'}</p></div>
                </div>
              )}

              {selectedFactura.observaciones && (
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-txt-secondary uppercase tracking-wider">Anotaciones</h3>
                  <p className="text-xs bg-gray-50 p-3 rounded-lg border border-gray-100 leading-relaxed text-txt-primary">
                    {selectedFactura.observaciones}
                  </p>
                </div>
              )}

              {facturaActual?.estado === 'Anulada' && (
                <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-xs text-rose-900">
                  <p className="font-bold">Factura anulada{facturaActual.anulada_en ? ` · ${new Date(facturaActual.anulada_en).toLocaleString('es-DO')}` : ''}</p>
                  <p className="mt-1 whitespace-pre-wrap">Motivo: {facturaActual.motivo_anulacion || 'No registrado (documento histórico).'}</p>
                </div>
              )}

              {facturaActual && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-txt-primary uppercase tracking-wider">Pagos Registrados</h3>

                  {activePagos.length > 0 && (
                    <ul className="divide-y divide-gray-100 rounded-xl border border-gray-100 bg-white overflow-hidden">
                      {activePagos.map(p => (
                        <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                          <div className="min-w-0">
                            <p className={`font-semibold ${p.estado === 'Anulado' ? 'text-txt-secondary line-through' : 'text-txt-primary'}`}>
                              {formatearMoneda(p.monto)}{' '}
                              <span className="font-normal text-txt-secondary">· {p.metodo_pago} · {p.fecha}</span>
                              {p.estado === 'Anulado' && <span className="ml-1 no-underline">· Anulado</span>}
                            </p>
                            {(p.numero_recibo || p.referencia || p.descripcion_metodo) && <p className="mt-0.5 text-txt-secondary">{[p.numero_recibo, p.referencia && `Ref. ${p.referencia}`, p.descripcion_metodo].filter(Boolean).join(' · ')}</p>}
                            {p.motivo_anulacion && <p className="mt-0.5 text-danger">Motivo: {p.motivo_anulacion}</p>}
                            {p.observaciones && <p className="mt-0.5 truncate text-txt-secondary">{p.observaciones}</p>}
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <button type="button" onClick={() => descargarReciboPago({ pago: p, factura: facturaActual, cliente: nombreCliente(clientes.find(c => c.id === facturaActual.cliente_id)), empresa: { nombre: perfil.empresaNombre || 'Empresa', rnc: perfil.empresaDatos?.rnc, telefono: perfil.empresaDatos?.telefono }, ...saldosDelRecibo(p) })} className="rounded-lg p-1.5 text-primary hover:bg-primary/5" aria-label={`Descargar recibo ${p.numero_recibo || p.id}`}><Download className="h-3.5 w-3.5" /></button>
                            {puede('facturas.anular_pago') && p.estado === 'Activo' && facturaActual.estado === 'Emitida' && <button type="button" onClick={() => handleEliminarPago(p)} className="rounded-lg p-1.5 text-danger transition-colors hover:bg-rose-50" aria-label={`Anular pago de ${formatearMoneda(p.monto)}`}><Trash2 className="w-3.5 h-3.5" /></button>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {aplicacionesAnticipo.length > 0 && (
                    <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-3 text-xs">
                      <p className="font-bold uppercase tracking-wider text-primary">Anticipos aplicados</p>
                      {aplicacionesAnticipo.map(({ anticipo, monto }) => <p key={`${anticipo.id}-${monto}`} className="mt-1 text-txt-primary">{anticipo.numero_recibo} · {formatearMoneda(monto)}</p>)}
                    </div>
                  )}

                  {pagoError && (
                    <div className="flex gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-danger" />
                      <span>{pagoError}</span>
                    </div>
                  )}

                  {puede('facturas.registrar_pago') &&
                    facturaActual.estado === 'Emitida' &&
                    (facturaActual.saldo_pendiente ?? facturaActual.total) > 0 && (
                      <form id="factura-registro-pago" onSubmit={handleRegistrarPago} className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-3">
                        <p className="text-xs font-bold text-txt-primary flex items-center gap-1.5">
                          <DollarSign className="h-3.5 w-3.5 text-primary" /> Registrar pago
                        </p>
                        <div className="grid grid-cols-1 gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 sm:grid-cols-3">
                          <div>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-amber-700">Saldo pendiente</p>
                            <p className="mt-1 text-base font-extrabold text-amber-900">{formatearMoneda(saldoPendientePago)}</p>
                          </div>
                          <div className="border-amber-200 sm:border-l sm:pl-3">
                            <p className="text-[9px] font-bold uppercase tracking-wider text-txt-secondary">Este pago</p>
                            <p className="mt-1 text-sm font-bold text-txt-primary">{montoPagoEsValido ? formatearMoneda(montoPagoIngresado) : formatearMoneda(0)}</p>
                          </div>
                          <div className="border-amber-200 sm:border-l sm:pl-3">
                            <p className="text-[9px] font-bold uppercase tracking-wider text-txt-secondary">Restará por cobrar</p>
                            <p className={`mt-1 text-sm font-bold ${montoPagoExcedeSaldo ? 'text-danger' : saldoLuegoDelPago === 0 && montoPagoEsValido ? 'text-success' : 'text-txt-primary'}`}>
                              {montoPagoExcedeSaldo ? 'Monto excedido' : formatearMoneda(saldoLuegoDelPago)}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="pago-monto" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider block">Monto (RD$) *</label>
                            <input
                              id="pago-monto"
                              type="text"
                              inputMode="decimal"
                              required
                              value={formMonto}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === '' || /^\d*\.?\d*$/.test(raw)) setFormMonto(raw);
                              }}
                              placeholder="0.00"
                              aria-describedby="monto-pago-ayuda"
                              className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            />
                            <p id="monto-pago-ayuda" className={`text-[11px] ${montoPagoExcedeSaldo ? 'font-semibold text-danger' : 'text-txt-secondary'}`}>
                              Máximo pendiente: {formatearMoneda(saldoPendientePago)}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="pago-metodo" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider block">Método *</label>
                            <select
                              id="pago-metodo"
                              value={formMetodo}
                              onChange={(e) => setFormMetodo(e.target.value as MetodoPago)}
                              className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            >
                              {METODOS_PAGO.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="pago-fecha" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider block">Fecha *</label>
                            <input
                              id="pago-fecha"
                              type="date"
                              required
                              min={facturaActual.fecha}
                              max={fechaLocalISO()}
                              value={formFechaPago}
                              onChange={(e) => setFormFechaPago(e.target.value)}
                              className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            />
                          </div>
                          {(formMetodo === 'Transferencia' || formMetodo === 'Tarjeta') && (
                            <div className="space-y-1">
                              <label htmlFor="pago-referencia" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider block">Referencia *</label>
                              <input id="pago-referencia" value={formReferenciaPago} onChange={(e) => setFormReferenciaPago(e.target.value)} maxLength={120} placeholder="Número de operación" className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white text-txt-primary" />
                            </div>
                          )}
                          {formMetodo === 'Otro' && (
                            <div className="space-y-1">
                              <label htmlFor="pago-descripcion-metodo" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider block">Descripción del método *</label>
                              <input id="pago-descripcion-metodo" value={formDescripcionMetodo} onChange={(e) => setFormDescripcionMetodo(e.target.value)} maxLength={120} placeholder="Ej: cheque o crédito interno" className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white text-txt-primary" />
                            </div>
                          )}
                          <div className="space-y-1">
                            <label htmlFor="pago-observaciones" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider block">Observaciones</label>
                            <input
                              id="pago-observaciones"
                              type="text"
                              value={formObsPago}
                              onChange={(e) => setFormObsPago(e.target.value)}
                              placeholder="Opcional"
                              className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          disabled={pagoBusy || montoPagoExcedeSaldo}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark disabled:opacity-60"
                        >
                          {pagoBusy ? 'Registrando…' : 'Registrar pago'}
                        </button>
                      </form>
                    )}
                </div>
              )}

              {pdfError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{pdfError}</span>
                </div>
              )}

              {facturaActual && <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-3">
                <div>
                  <p className="text-sm font-bold text-txt-primary">Documento de la factura</p>
                  <p className="text-xs text-txt-secondary">Descarga el PDF o envíalo directamente al cliente por WhatsApp.</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleDescargarPdf(buildPdfDataFromFactura(facturaActual))}
                    disabled={pdfBusy || pagoBusy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" /> {pdfBusy ? 'Generando…' : 'Descargar PDF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEnviarWhatsApp(facturaActual)}
                    disabled={pdfBusy || pagoBusy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1fb457] disabled:opacity-60"
                  >
                    <MessageCircle className="w-4 h-4" /> Enviar PDF por WhatsApp
                  </button>
                  {buildTicketDataFromFactura(facturaActual) && (
                    <button
                      ref={imprimirTicketBtnRef}
                      type="button"
                      onClick={() => handleAbrirTicket(facturaActual)}
                      disabled={pdfBusy || pagoBusy}
                      aria-label={`Vista previa e impresión del ticket de ${facturaActual.numero_factura}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                      <Printer className="w-4 h-4" /> Imprimir ticket
                    </button>
                  )}
                  {ticketError && (
                    <p className="text-xs text-danger">{ticketError}</p>
                  )}
                </div>
              </div>}

              {puede('facturas.anular') && selectedFactura.estado === 'Emitida' && (
                <div className="pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => { setAccionError(null); setFacturaAccion({ factura: selectedFactura, tipo: 'anular' }); }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-danger transition-colors hover:bg-rose-50"
                  >
                    <Ban className="w-4 h-4" /> Anular factura
                  </button>
                </div>
              )}
              {perfil.rol === 'dueño' && facturaActual?.estado === 'Anulada' && (
                <div className="pt-4 border-t border-gray-100">
                  <button type="button" onClick={() => { setAccionError(null); setFacturaAccion({ factura: facturaActual, tipo: facturaActual.archivada ? 'restaurar' : 'archivar' }); }} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-txt-primary hover:bg-gray-50">
                    {facturaActual.archivada ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />} {facturaActual.archivada ? 'Restaurar factura' : 'Archivar factura'}
                  </button>
                </div>
              )}
            </div>
            </div>
          </div>
        </div>
      )}

      <LineObservationDialog
        open={Boolean(observationLine && observationProduct)}
        itemName={observationProduct?.nombre || ''}
        value={observationLine?.descripcionLinea || ''}
        onSave={(value) => {
          if (observationLine) handleDescripcionFactura(observationLine.key, value);
        }}
        onClose={closeObservation}
      />

      {ticketPreviewData && createPortal(
        <div className="ticket-preview-modal fixed inset-0 z-[70] overflow-y-auto bg-black/40 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="ticket-preview-title">
          <style>{`
            @media print {
              html, body {
                width: 80mm !important;
                max-width: 80mm !important;
                min-width: 0 !important;
                min-height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                overflow: visible !important;
                background: #fff !important;
                box-sizing: border-box !important;
              }
              #root { display: none !important; }
              .ticket-preview-modal {
                position: static !important;
                display: block !important;
                width: 80mm !important;
                max-width: 80mm !important;
                min-width: 0 !important;
                min-height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                overflow: visible !important;
                background: #fff !important;
                box-sizing: border-box !important;
              }
              .ticket-preview-stage {
                display: block !important;
                width: 80mm !important;
                max-width: 80mm !important;
                min-width: 0 !important;
                min-height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                overflow: visible !important;
                box-sizing: border-box !important;
              }
              .ticket-preview-dialog {
                display: block !important;
                width: 74mm !important;
                max-width: 74mm !important;
                min-width: 0 !important;
                margin: 0 auto !important;
                padding: 0 !important;
                border: 0 !important;
                border-radius: 0 !important;
                box-shadow: none !important;
                background: #fff !important;
                box-sizing: border-box !important;
              }
              .ticket-preview-chrome { display: none !important; }
              .ticket-preview-content {
                max-height: none !important;
                overflow: visible !important;
                margin: 0 !important;
                padding: 0 !important;
                background: #fff !important;
                box-sizing: border-box !important;
              }
            }
          `}</style>
          <div className="ticket-preview-stage flex min-h-full items-start justify-center p-3 sm:items-center sm:p-4">
            <div className="ticket-preview-dialog my-3 flex w-full max-w-md flex-col rounded-2xl border border-gray-100 bg-white shadow-xl sm:my-8">
              <div className="ticket-preview-chrome border-b border-gray-100 bg-gray-50 px-5 py-4 rounded-t-2xl">
                <div>
                  <h2 id="ticket-preview-title" className="text-base font-bold text-txt-primary">Vista previa del ticket</h2>
                  <p className="text-xs text-txt-secondary">Revisa el contenido antes de enviarlo a la impresora.</p>
                </div>
              </div>

              <div className="ticket-preview-content max-h-[65vh] overflow-y-auto bg-gray-50 p-4 sm:max-h-[70vh]">
                <TicketTermico data={ticketPreviewData} className="ticket-print-area border border-gray-200" />
              </div>

              <div className="ticket-preview-chrome grid grid-cols-2 gap-2 border-t border-gray-100 p-4">
                <button
                  type="button"
                  onClick={handleCerrarTicket}
                  disabled={isPrintingTicket}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-txt-primary transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={handleImprimirTicket}
                  disabled={isPrintingTicket}
                  aria-label="Imprimir ticket térmico"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-dark disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                >
                  <Printer className="w-4 h-4" /> {isPrintingTicket ? 'Imprimiendo…' : 'Imprimir'}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
