/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, FileSpreadsheet, Receipt, Trash2, CheckCircle, XCircle, AlertTriangle, User, Calendar, Download, MessageCircle, Clock, Printer, X, Edit2 } from 'lucide-react';
import { Cotizacion, CotizacionDetalle, Factura, Producto, Cliente, EstadoCotizacion, PerfilUsuario, Entrada, Anticipo } from '../types';
import { StorageManager } from '../data';
import DataTable, { ColumnDef } from '../components/DataTable';
import BadgeEstado from '../components/BadgeEstado';
import { construirCotizacionPdf, textoWhatsApp, CotizacionPdfData } from '../utils/cotizacionPdf';
import { formatearMoneda } from '../utils/moneda';
import { precioSugeridoInterno } from '../utils/discount';
import { costoHistoricoPorProducto } from '../utils/margen';
import { useConfirm } from '../components/ConfirmDialog';
import TicketTermico, { TicketTermicoData } from '../components/TicketTermico';
import SearchSelect from '../components/SearchSelect';
import { useModalDialog } from '../hooks/useModalDialog';
import LineObservationDialog, { LineObservationButton } from '../components/LineObservationDialog';
import ClientAutocomplete from '../components/ClientAutocomplete';
import { fechaLocalISO } from '../utils/fecha';
import AnticipoPanel from '../components/AnticipoPanel';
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

/** Una línea del formulario de creación rápida — mientras se edita, cantidad
 *  puede quedar vacía (input controlado), por eso es string y se parsea al
 *  enviar. `precioUnitario` arranca sugerido por cantidad y puede ajustarse
 *  entre el costo de la sucursal y el precio de lista. */
interface LineaRapida {
  key: number;
  productoId: number | '';
  cantidad: string;
  precioUnitario: string;
  descripcionLinea: string;
}

let nextLineaKey = 1;
const lineaVacia = (): LineaRapida => ({ key: nextLineaKey++, productoId: '', cantidad: '1', precioUnitario: '', descripcionLinea: '' });
const calcularItbis = (subtotal: number): number => Math.round(subtotal * 18) / 100;
function cantidadMaxima(producto?: Producto): number {
  if (!producto) return 0;
  if (producto.tipo === 'Servicio') return 1_000_000;
  return Math.max(0, Math.floor(producto.stock_disponible ?? producto.cantidad_disponible));
}

// Orden de aparición por estado: primero las Pendientes, luego las Rechazadas y
// al final las Aprobadas (ventas cerradas; se conservan siempre). Dentro de cada
// estado, las más recientes aparecen primero.
const ORDEN_ESTADO: Record<EstadoCotizacion, number> = {
  Pendiente: 0,
  Rechazada: 1,
  Aprobada: 2,
};

interface CotizacionesViewProps {
  id?: string;
  cotizaciones: Cotizacion[];
  detalles: CotizacionDetalle[];
  facturas: Factura[];
  productos: Producto[];
  clientes: Cliente[];
  entradas: Entrada[];
  onRefreshData: () => void;
  perfil: PerfilUsuario;
  puede: (permiso: string) => boolean;
  onNavigate?: (tab: string) => void;
  anticipos: Anticipo[];
}

/**
 * Gestión comercial de cotizaciones (solo administrador). La CREACIÓN de nuevas
 * cotizaciones ya no vive aquí: se hace desde el CARRITO del Catálogo (mismo flujo
 * para cliente y administrador). Esta vista conserva el historial y la gestión:
 * ver detalle, aprobar/rechazar/revertir, descargar PDF, enviar por WhatsApp y
 * eliminar.
 */
export default function CotizacionesView({
  id,
  cotizaciones,
  detalles,
  facturas,
  productos,
  clientes,
  entradas,
  onRefreshData,
  perfil,
  puede,
  onNavigate,
  anticipos,
}: CotizacionesViewProps) {
  // Diálogo de confirmación propio (reemplaza window.confirm).
  const { confirm, confirmDialog } = useConfirm();

  // Creación rápida: cliente + tabla de líneas, sin salir a navegar el
  // Catálogo — misma llamada (crearCotizacionAdmin) que ya usaba el carrito.
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [observationTarget, setObservationTarget] = useState<{ scope: 'create' | 'edit'; key: number } | null>(null);
  const [createNombre, setCreateNombre] = useState('');
  const [createTelefono, setCreateTelefono] = useState('');
  const [createFecha, setCreateFecha] = useState(fechaLocalISO);
  const [createObservaciones, setCreateObservaciones] = useState('');
  const [createFechaVencimiento, setCreateFechaVencimiento] = useState('');
  const [createCondicionesPago, setCreateCondicionesPago] = useState('Contado');
  const [createAplicaItbis, setCreateAplicaItbis] = useState(false);
  const [createLineas, setCreateLineas] = useState<LineaRapida[]>([]);
  const [productoAgregarId, setProductoAgregarId] = useState<number | ''>('');
  const [createBusy, setCreateBusy] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createDraftKey, setCreateDraftKey] = useState<string | null>(null);
  const [pendingCreateDraft, setPendingCreateDraft] = useState<StoredCommercialDocumentDraft | null>(null);
  const [createDraftNotice, setCreateDraftNotice] = useState('');

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Cotizacion | null>(null);
  const [estadoError, setEstadoError] = useState<string | null>(null);
  const [facturaBusy, setFacturaBusy] = useState(false);
  const [facturaError, setFacturaError] = useState<string | null>(null);
  const [reabrirQuote, setReabrirQuote] = useState<Cotizacion | null>(null);
  const [reabrirBusy, setReabrirBusy] = useState(false);
  const [reabrirError, setReabrirError] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [ticketPreviewData, setTicketPreviewData] = useState<TicketTermicoData | null>(null);
  const [isPrintingTicket, setIsPrintingTicket] = useState(false);
  const printingTicketRef = useRef(false);
  const afterPrintListenerRef = useRef<(() => void) | null>(null);
  const pendingNewCotizacionRef = useRef<boolean>(false);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Cotizacion | null>(null);
  const [editClienteId, setEditClienteId] = useState<number | ''>('');
  const [editFecha, setEditFecha] = useState('');
  const [editObservaciones, setEditObservaciones] = useState('');
  const [editFechaVencimiento, setEditFechaVencimiento] = useState('');
  const [editCondicionesPago, setEditCondicionesPago] = useState('');
  const [editAplicaItbis, setEditAplicaItbis] = useState(false);
  const [editLineas, setEditLineas] = useState<LineaRapida[]>([]);
  const [editProductoAgregarId, setEditProductoAgregarId] = useState<number | ''>('');
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Si se navega fuera de la vista mientras el cuadro de impresión está abierto,
  // se retira el listener para evitar actualizar un componente ya desmontado.
  useEffect(() => () => {
    const listener = afterPrintListenerRef.current;
    if (listener) window.removeEventListener('afterprint', listener);
    afterPrintListenerRef.current = null;
    printingTicketRef.current = false;
  }, []);

  const activeDetails = useMemo(() => {
    if (!selectedQuote) return [];
    return detalles.filter(d => d.cotizacion_id === selectedQuote.id);
  }, [selectedQuote, detalles]);

  // Lista ordenada por estado (Pendiente → Rechazada → Aprobada) y, dentro de cada
  // estado, por fecha descendente (más recientes primero). Es el orden por defecto;
  // el usuario puede reordenar haciendo clic en una columna.
  const cotizacionesOrdenadas = useMemo(() => {
    return [...cotizaciones].sort((a, b) => {
      const pa = ORDEN_ESTADO[a.estado] ?? 99;
      const pb = ORDEN_ESTADO[b.estado] ?? 99;
      if (pa !== pb) return pa - pb;
      if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
      return b.id - a.id;
    });
  }, [cotizaciones]);

  // Una cotización es únicamente informativa: cambiar su estado nunca reserva
  // ni mueve inventario. El stock se descuenta al generar la factura.
  const handleSetEstado = async (quote: Cotizacion, nuevoEstado: EstadoCotizacion) => {
    setEstadoError(null);

    // Todo cambio de estado se confirma antes de ejecutarse, para evitar
    // aprobar/rechazar/reactivar por un toque accidental (sobre todo en móvil).
    {
      const num = <strong className="text-txt-primary">"{quote.numero_cotizacion}"</strong>;
      const config: Record<EstadoCotizacion, { title: string; message: React.ReactNode; confirmLabel: string; tone: 'danger' | 'warning' | 'primary' }> = {
        Aprobada: {
          title: 'Aprobar cotización',
          message: <>La cotización {num} quedará marcada como aceptada. El inventario no cambiará hasta generar la factura. ¿Deseas continuar?</>,
          confirmLabel: 'Sí, aprobar',
          tone: 'primary',
        },
        Rechazada: {
          title: 'Rechazar cotización',
          message: <>¿Seguro que deseas rechazar la cotización {num}? Este cambio no afecta el inventario.</>,
          confirmLabel: 'Sí, rechazar',
          tone: 'danger',
        },
        Pendiente: {
          title: 'Devolver a pendiente',
          message: <>La cotización {num} volverá al estado pendiente. Este cambio no afecta el inventario. ¿Deseas continuar?</>,
          confirmLabel: 'Sí, continuar',
          tone: 'warning',
        },
      };
      const cfg = config[nuevoEstado];
      const confirmar = await confirm({ ...cfg, cancelLabel: 'Cancelar' });
      if (!confirmar) return;
    }

    const { error } = await StorageManager.cambiarEstadoCotizacion(quote.id, nuevoEstado);
    if (error) {
      setEstadoError(error);
      return;
    }
    onRefreshData();
    if (selectedQuote && selectedQuote.id === quote.id) {
      setSelectedQuote({ ...selectedQuote, estado: nuevoEstado });
    }
  };

  const handleDelete = async (quote: Cotizacion) => {
    const ok = await confirm({
      title: 'Eliminar cotización',
      message: (
        <>¿Seguro que deseas eliminar por completo la cotización <strong className="text-txt-primary">"{quote.numero_cotizacion}"</strong>? Esto borrará también sus registros asociados y no se puede deshacer.</>
      ),
      confirmLabel: 'Eliminar',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await StorageManager.deleteCotizacion(quote.id);
    } catch (err) {
      console.error('No se pudo eliminar la cotización:', err);
      return;
    }
    onRefreshData();
    setIsDetailOpen(false);
  };

  // Productos cotizables: activos únicamente (un producto Inactivo no debería
  // poder agregarse a una cotización nueva, igual que en el Catálogo).
  const productosActivos = useMemo(() => productos.filter(p => p.estado === 'Activo'), [productos]);

  // Costo unitario promedio ponderado acumulado hasta la FECHA del documento,
  // replicando la fórmula SQL del servidor (validarPreciosVenta). Así el "mínimo"
  // mostrado coincide con el costo que la API valida al guardar en esa fecha.
  const sucursalIdCotizacion = perfil.sucursalActivaId ?? 0;
  const costosHistoricos = useMemo(
    () => costoHistoricoPorProducto(entradas, sucursalIdCotizacion, createFecha),
    [entradas, sucursalIdCotizacion, createFecha]
  );
  const costoMinimoDe = (producto?: Producto): number => {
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

  const costosHistoricosEdit = useMemo(
    () => costoHistoricoPorProducto(entradas, sucursalIdCotizacion, editFecha || fechaLocalISO()),
    [entradas, sucursalIdCotizacion, editFecha]
  );
  const costoMinimoDeEdit = (producto?: Producto): number => {
    if (!producto) return 0;
    if (producto.tipo === 'Servicio') return 0;
    return costosHistoricosEdit.get(producto.id) ?? producto.costo_unitario ?? 0;
  };

  const resetCreateForm = () => {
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
  };

  const handleOpenCreate = () => {
    resetCreateForm();
    const key = commercialDocumentDraftKey('cotizacion', perfil);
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
    const costs = costoHistoricoPorProducto(entradas, sucursalIdCotizacion, draft.fecha || fechaLocalISO());
    const revalidated = revalidateCommercialDraftLines(draft.lineas, productos, costs);
    const recoveredLines: LineaRapida[] = revalidated.lines.map(line => ({ ...line, key: nextLineaKey++ }));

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

  const handleOpenEdit = (quote: Cotizacion) => {
    const dets = detalles.filter(d => d.cotizacion_id === quote.id);
    setEditingQuote(quote);
    setEditClienteId(quote.cliente_id ?? '');
    setEditFecha(quote.fecha);
    setEditObservaciones(quote.observaciones ?? '');
    setEditFechaVencimiento(quote.fecha_vencimiento ?? '');
    setEditCondicionesPago(quote.condiciones_pago ?? '');
    setEditAplicaItbis(quote.aplica_itbis);
    setEditLineas(dets.map(d => ({
      key: nextLineaKey++,
      productoId: d.producto_id,
      cantidad: String(d.cantidad),
      precioUnitario: String(d.precio_unitario_historico),
      descripcionLinea: d.descripcion_linea ?? '',
    })));
    setEditProductoAgregarId('');
    setEditError(null);
    setIsEditOpen(true);
  };

  const handleEditRemoveLinea = (key: number) =>
    setEditLineas(prev => prev.filter(l => l.key !== key));

  const seleccionarProductoEdit = (value: string) => {
    const productoId = Number(value);
    const producto = productosActivos.find(item => item.id === productoId);
    if (!producto) return;
    setEditLineas(prev => {
      if (producto.tipo === 'Producto' && prev.some(linea => linea.productoId === producto.id)) return prev;
      return [...prev, {
        ...lineaVacia(),
        productoId: producto.id,
        precioUnitario: String(producto.tipo === 'Servicio' ? producto.precio_venta : precioSugeridoInterno(1, producto.precio_venta, costoMinimoDeEdit(producto))),
      }];
    });
    setEditProductoAgregarId('');
  };

  const handleEditChangeLineaCantidad = (key: number, cantidad: string) => {
    setEditLineas(prev => prev.map(l => {
      if (l.key !== key) return l;
      const producto = l.productoId === '' ? undefined : productos.find(p => p.id === l.productoId);
      if (!producto) return { ...l, cantidad };
      const cantNum = Math.max(1, Math.floor(Number(cantidad) || 1));
      return { ...l, cantidad: cantidad === '' ? '' : String(cantNum), precioUnitario: String(precioSugeridoInterno(cantNum, producto.precio_venta, costoMinimoDeEdit(producto))) };
    }));
  };

  const handleEditChangeLineaPrecio = (key: number, precio: string) =>
    setEditLineas(prev => prev.map(l => l.key === key ? { ...l, precioUnitario: precio } : l));

  const handleEditChangeLineaDescripcion = (key: number, descripcionLinea: string) =>
    setEditLineas(prev => prev.map(l => l.key === key ? { ...l, descripcionLinea } : l));

  const editSubtotal = useMemo(() =>
    editLineas.reduce((acc, l) => acc + (Number(l.cantidad) || 0) * (Number(l.precioUnitario) || 0), 0),
  [editLineas]);
  const editItbis = editAplicaItbis ? calcularItbis(editSubtotal) : 0;
  const editTotal = editSubtotal + editItbis;

  const handleSubmitEdit = async () => {
    setEditError(null);
    if (!editFecha) { setEditError('Selecciona la fecha de la cotización.'); return; }
    if (editFechaVencimiento && editFechaVencimiento < editFecha) { setEditError('El vencimiento no puede ser anterior a la cotización.'); return; }
    if (editLineas.length === 0) { setEditError('Agrega al menos un producto o servicio.'); return; }
    if (editLineas.some(l => l.productoId === '' || !Number.isInteger(Number(l.cantidad)) || Number(l.cantidad) <= 0)) {
      setEditError('Completa cada línea con un producto y una cantidad entera mayor que cero.');
      return;
    }
    const productosFisicos = editLineas.filter(l => productos.find(p => p.id === l.productoId)?.tipo === 'Producto').map(l => l.productoId);
    if (new Set(productosFisicos).size !== productosFisicos.length) {
      setEditError('Cada producto físico debe aparecer una sola vez.');
      return;
    }
    const precioInvalido = editLineas.find(l => {
      const producto = productos.find(p => p.id === l.productoId);
      const precio = Number(l.precioUnitario);
      return !producto || !Number.isFinite(precio) || precio < 0 || (producto.tipo === 'Producto' && (precio < costoMinimoDeEdit(producto) || precio > producto.precio_venta));
    });
    if (precioInvalido) {
      const p = productos.find(pr => pr.id === precioInvalido.productoId);
      setEditError(p?.tipo === 'Servicio'
        ? `El precio de ${p.nombre} debe ser igual o mayor que ${formatearMoneda(0)}.`
        : `El precio de ${p?.nombre ?? 'la línea'} debe estar entre ${formatearMoneda(costoMinimoDeEdit(p))} y ${formatearMoneda(p?.precio_venta ?? 0)}.`);
      return;
    }
    const items = editLineas.map(l => ({
      producto_id: l.productoId as number,
      cantidad: Math.floor(Number(l.cantidad)),
      precio_unitario_historico: Number(l.precioUnitario) || 0,
      descripcion_linea: l.descripcionLinea.trim() || null,
    }));
    setEditBusy(true);
    const { error } = await StorageManager.editarCotizacion(editingQuote!.id, {
      clienteId: editClienteId === '' ? null : editClienteId as number,
      fecha: editFecha,
      observaciones: editObservaciones,
      fechaVencimiento: editFechaVencimiento || undefined,
      condicionesPago: editCondicionesPago || undefined,
      aplicaItbis: editAplicaItbis,
      items,
    });
    setEditBusy(false);
    if (error) { setEditError(error); return; }
    setIsEditOpen(false);
    setIsDetailOpen(false);
    onRefreshData();
  };

  useEffect(() => {
    const abrirDesdeAccesoRapido = window.sessionStorage.getItem('pymex_abrir_nueva_cotizacion') === '1';
    if (!abrirDesdeAccesoRapido) return;

    if (!puede('cotizaciones.crear')) {
      window.sessionStorage.removeItem('pymex_abrir_nueva_cotizacion');
      return;
    }
    if (productos.length === 0) return;

    window.sessionStorage.removeItem('pymex_abrir_nueva_cotizacion');
    handleOpenCreate();
  }, [productos.length, puede]);

  useEffect(() => {
    if (!pendingNewCotizacionRef.current) return;
    if (cotizaciones.length === 0) return;
    pendingNewCotizacionRef.current = false;
    const newest = [...cotizaciones].sort((a, b) => b.id - a.id)[0];
    if (!newest) return;
    setSelectedQuote(newest);
    setEstadoError(null);
    setPdfError(null);
    setIsDetailOpen(true);
  }, [cotizaciones]);

  const handleRemoveLinea = (key: number) =>
    setCreateLineas(prev => prev.filter(l => l.key !== key));

  const seleccionarProductoCotizacion = (value: string) => {
    const productoId = Number(value);
    const producto = productosActivos.find(item => item.id === productoId);
    if (!producto || cantidadMaxima(producto) < 1) return;
    setCreateLineas(prev => {
      if (producto.tipo === 'Producto' && prev.some(linea => linea.productoId === producto.id)) return prev;
      return [...prev, {
        ...lineaVacia(),
        productoId: producto.id,
        precioUnitario: String(producto.tipo === 'Servicio' ? producto.precio_venta : precioSugeridoInterno(1, producto.precio_venta, costoMinimoDe(producto))),
      }];
    });
    setProductoAgregarId('');
  };

  const handleChangeLineaCantidad = (key: number, cantidad: string) => {
    setCreateLineas(prev => prev.map(l => {
      if (l.key !== key) return l;
      const producto = l.productoId === '' ? undefined : productos.find(p => p.id === l.productoId);
      if (!producto) return { ...l, cantidad };
      const cantNum = Math.min(cantidadMaxima(producto), Math.max(1, Math.floor(Number(cantidad) || 1)));
      return { ...l, cantidad: cantidad === '' ? '' : String(cantNum), precioUnitario: String(precioSugeridoInterno(cantNum, producto.precio_venta, costoMinimoDe(producto))) };
    }));
  };

  const handleChangeLineaPrecio = (key: number, precio: string) => {
    setCreateLineas(prev => prev.map(linea => linea.key === key ? { ...linea, precioUnitario: precio } : linea));
  };

  const handleChangeLineaDescripcion = (key: number, descripcionLinea: string) => {
    setCreateLineas(prev => prev.map(linea => linea.key === key ? { ...linea, descripcionLinea } : linea));
  };

  const createSubtotal = useMemo(() => {
    return createLineas.reduce((acc, l) => {
      const cant = Number(l.cantidad) || 0;
      const precio = Number(l.precioUnitario) || 0;
      return acc + cant * precio;
    }, 0);
  }, [createLineas]);
  const createItbis = createAplicaItbis ? calcularItbis(createSubtotal) : 0;
  const createTotal = createSubtotal + createItbis;

  const handleSubmitCreate = async () => {
    setCreateError(null);
    if (!createFecha) {
      setCreateError('Selecciona la fecha de la cotización.');
      return;
    }
    if (createFechaVencimiento && createFechaVencimiento < createFecha) {
      setCreateError('El vencimiento no puede ser anterior a la cotización.');
      return;
    }
    if (createLineas.some(linea => linea.productoId === '' || !Number.isInteger(Number(linea.cantidad)) || Number(linea.cantidad) <= 0)) {
      setCreateError('Completa cada línea con un producto y una cantidad entera mayor que cero.');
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
      .filter(l => l.productoId !== '' && Number(l.cantidad) > 0)
      .map(l => ({
        producto_id: l.productoId as number,
        cantidad: Math.floor(Number(l.cantidad)),
        precio_unitario_historico: Number(l.precioUnitario) || 0,
        descripcion_linea: l.descripcionLinea.trim() || null,
      }));
    if (items.length === 0) {
      setCreateError('Agrega al menos un producto con cantidad mayor a cero.');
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
    const { error } = await StorageManager.crearCotizacionAdmin({
      clienteId: clienteExistente?.id,
      nombre: createNombre,
      telefono: createTelefono,
      fecha: createFecha,
      observaciones: createObservaciones,
      fechaVencimiento: createFechaVencimiento || undefined,
      condicionesPago: createCondicionesPago || undefined,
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
    pendingNewCotizacionRef.current = true;
    setIsCreateOpen(false);
    onRefreshData();
  };

  // Genera la factura de una cotización YA APROBADA. Este es el momento en que
  // el servidor verifica y descuenta el inventario de forma atómica.
  const handleGenerarFactura = async (quote: Cotizacion) => {
    setFacturaError(null);
    setFacturaBusy(true);
    const { numero, error } = await StorageManager.crearFacturaDesdeCotizacion(quote.id);
    setFacturaBusy(false);
    if (error) {
      setFacturaError(error);
      return;
    }
    if (numero) window.sessionStorage.setItem('pymex_abrir_factura_numero', numero);
    onRefreshData();
    onNavigate?.('facturas');
  };

  const handleReabrirFacturada = async (motivo: string) => {
    if (!reabrirQuote) return;
    setReabrirBusy(true); setReabrirError(null);
    const { error } = await StorageManager.reabrirCotizacion(reabrirQuote.id, motivo);
    setReabrirBusy(false);
    if (error) { setReabrirError(error); return; }
    setReabrirQuote(null); setIsDetailOpen(false); onRefreshData();
  };

  const seguimientoCotizacion = (quote: Cotizacion) => {
    const tieneFacturaEmitida = facturas.some(factura => factura.cotizacion_id === quote.id && factura.estado === 'Emitida');
    const tieneFacturaAnulada = facturas.some(factura => factura.cotizacion_id === quote.id && factura.estado === 'Anulada');
    const tieneAnticipoActivo = anticipos.some(anticipo => anticipo.cotizacion_id === quote.id && anticipo.estado === 'Activo');
    return (
      <div className="flex flex-wrap gap-1.5">
        {puede('cotizaciones.editar') && quote.estado === 'Pendiente' && (
          <button type="button" onClick={() => handleOpenEdit(quote)} className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-100">
            <Edit2 className="h-3.5 w-3.5" /> Editar
          </button>
        )}
        {puede('cotizaciones.cambiar_estado') && quote.estado === 'Pendiente' && (
          <>
            <button type="button" onClick={() => handleSetEstado(quote, 'Aprobada')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100">
              <CheckCircle className="h-3.5 w-3.5" /> Aprobar
            </button>
            <button type="button" disabled={tieneAnticipoActivo} title={tieneAnticipoActivo ? 'Anula primero los anticipos activos' : undefined} onClick={() => handleSetEstado(quote, 'Rechazada')} className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50">
              <XCircle className="h-3.5 w-3.5" /> Rechazar
            </button>
          </>
        )}
        {puede('cotizaciones.cambiar_estado') && quote.estado === 'Rechazada' && (
          <button type="button" onClick={() => handleSetEstado(quote, 'Pendiente')} className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100">
            <Clock className="h-3.5 w-3.5" /> Reabrir
          </button>
        )}
        {perfil.rol === 'dueño' && quote.estado === 'Aprobada' && !tieneFacturaEmitida && tieneFacturaAnulada && (
          <button type="button" onClick={() => { setReabrirError(null); setReabrirQuote(quote); }} className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100"><Clock className="h-3.5 w-3.5" /> Corregir</button>
        )}
        {puede('facturas.crear') && quote.estado === 'Aprobada' && !tieneFacturaEmitida && !tieneFacturaAnulada && (
          <button type="button" disabled={facturaBusy || quote.total <= 0} title={quote.total <= 0 ? 'Una cotización sin saldo no puede facturarse.' : undefined} onClick={() => handleGenerarFactura(quote)} className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-50">
            <Receipt className="h-3.5 w-3.5" /> Facturar
          </button>
        )}
        {quote.estado === 'Aprobada' && tieneFacturaEmitida && <span className="text-[11px] font-semibold text-emerald-700">Facturada</span>}
      </div>
    );
  };

  // Arma los datos del PDF a partir de una cotización guardada (usa los valores
  // históricos de sus detalles, que son la fuente de verdad de lo cotizado).
  const buildPdfDataFromQuote = (quote: Cotizacion): CotizacionPdfData => {
    const cli = clientes.find(c => c.id === quote.cliente_id);
    const dets = detalles.filter(d => d.cotizacion_id === quote.id);
    return {
      numero: quote.numero_cotizacion,
      fecha: quote.fecha,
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
      subtotal: quote.subtotal,
      aplicaItbis: quote.aplica_itbis,
      itbis: quote.itbis,
      total: quote.total,
      observaciones: quote.observaciones,
      fechaVencimiento: quote.fecha_vencimiento,
      condicionesPago: quote.condiciones_pago,
      empresaNombre: perfil.empresaNombre || 'Cotización',
      empresaLogoUrl: perfil.empresaLogoUrl,
      empresaRazonSocial: perfil.empresaDatos?.razon_social,
      empresaRnc: perfil.empresaDatos?.rnc,
      empresaTelefono: perfil.empresaDatos?.telefono,
      empresaCorreo: perfil.empresaDatos?.correo,
      empresaDireccion: perfil.empresaDatos?.mostrar_direccion_documentos ? perfil.empresaDatos.direccion : null,
      empresaMensaje: perfil.empresaDatos?.mensaje_documentos,
      empresaTema: perfil.empresaTema,
      estadoDocumento: quote.estado,
    };
  };

  // El ticket reutiliza la misma instantánea histórica usada por el PDF. No se
  // recalculan precios, totales ni descuentos: estos últimos no se guardan como
  // campo separado en las cotizaciones actuales y por eso se omiten del ticket.
  const buildTicketDataFromQuote = (quote: Cotizacion): TicketTermicoData | null => {
    const documento = buildPdfDataFromQuote(quote);
    if (!documento.numero || documento.items.length === 0) return null;

    let hora = '';
    if (quote.creado_en) {
      const creado = new Date(quote.creado_en);
      if (!Number.isNaN(creado.getTime())) {
        hora = creado.toLocaleTimeString('es-DO', {
          hour: '2-digit',
          minute: '2-digit',
        });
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
      mensajeAgradecimiento: perfil.empresaDatos?.mensaje_documentos || undefined,
    };
  };

  const handleAbrirTicket = (quote: Cotizacion) => {
    const data = buildTicketDataFromQuote(quote);
    if (!data) return;
    setTicketPreviewData(data);
  };

  const handleCerrarTicket = () => {
    if (isPrintingTicket) return;
    setTicketPreviewData(null);
  };

  // Espera únicamente a los recursos visuales ya presentes en el ticket. No usa
  // temporizadores: si el logo falla, su propio onError lo oculta y se continúa
  // con el encabezado textual, que siempre está disponible.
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
          // Una decodificación fallida se trata como logo no disponible.
        }
      }
    }));

    // Da a React un ciclo de pintura para retirar elegantemente una imagen que
    // haya disparado onError antes de abrir el diálogo de impresión.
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

  // Enviar una cotización APROBADA por WhatsApp: genera y descarga el PDF (para
  // adjuntarlo) y abre WhatsApp con el número del cliente registrado y un resumen.
  // WhatsApp no permite adjuntar archivos por URL; por eso el PDF se descarga
  // para que el administrador lo adjunte con el clip del chat.
  const handleEnviarWhatsApp = async (quote: Cotizacion) => {
    setPdfError(null);
    // Abrimos la pestaña de WhatsApp de forma SÍNCRONA (dentro del gesto del clic)
    // para que el bloqueador de pop-ups no la bloquee tras generar el PDF (async).
    const waWindow = window.open('', '_blank');

    const cli = clientes.find(c => c.id === quote.cliente_id);
    const data = buildPdfDataFromQuote(quote);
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

  const nombreCliente = (cli: Cliente | undefined) =>
    !cli || cli.nombre === 'Cliente sin especificar' ? 'Consumidor final' : cli.nombre;

  const columns: ColumnDef<Cotizacion>[] = [
    {
      key: 'numero_cotizacion',
      label: 'Nº Cotización',
      render: (row) => <span className="font-mono text-xs text-primary font-bold">{row.numero_cotizacion}</span>,
      sortable: true,
    },
    {
      key: 'fecha',
      label: 'Fecha Emisión',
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
      label: 'Cliente Destinatario',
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
      label: 'Monto Total',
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
      key: 'seguimiento',
      label: 'Seguimiento',
      render: seguimientoCotizacion,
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
  const closeEdit = useCallback(() => setIsEditOpen(false), []);
  const observationLine = observationTarget?.scope === 'create'
    ? createLineas.find(line => line.key === observationTarget.key)
    : editLineas.find(line => line.key === observationTarget?.key);
  const observationProduct = observationLine?.productoId === '' ? undefined : productos.find(producto => producto.id === observationLine?.productoId);
  const closeObservation = useCallback(() => setObservationTarget(null), []);
  const openQuoteDetail = (row: Cotizacion) => {
    setSelectedQuote(row);
    setEstadoError(null);
    setPdfError(null);
    setIsDetailOpen(true);
  };
  const { dialogRef: createModalRef } = useModalDialog(closeCreate, isCreateOpen && observationTarget === null);
  const { dialogRef: detailModalRef } = useModalDialog(closeDetail, isDetailOpen && !reabrirQuote);
  const { dialogRef: editModalRef } = useModalDialog(closeEdit, isEditOpen && observationTarget === null);

  return (
    <div id={id || 'cotizaciones-view'} className="space-y-6">
      {confirmDialog}
      <ReasonDialog open={Boolean(reabrirQuote)} title="Reabrir cotización para corregir" description="La cotización volverá a Pendiente. Podrás editarla, aprobarla nuevamente y emitir una factura con un número nuevo; las facturas anuladas conservarán su historial." confirmLabel="Reabrir cotización" busy={reabrirBusy} error={reabrirError} onCancel={() => { if (!reabrirBusy) setReabrirQuote(null); }} onConfirm={handleReabrirFacturada} />
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Cotizaciones</h1>
          <p className="text-xs text-txt-secondary">
            Crea propuestas, consulta su historial y conviértelas en facturas cuando sean aprobadas.
          </p>
        </div>
        {puede('cotizaciones.crear') && (
          <button
            type="button"
            onClick={handleOpenCreate}
            disabled={productos.length === 0}
            className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            title={productos.length === 0 ? 'Debe registrar primero productos en el Inventario para cotizar.' : undefined}
          >
            <Plus className="w-4 h-4" /> Nueva cotización
          </button>
        )}
      </div>

      {productos.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">Antes de crear una cotización:</p>
            <ul className="list-disc pl-4 mt-1 space-y-0.5 font-medium">
              <li>Debe tener productos con precio de venta cargado en el Inventario.</li>
            </ul>
          </div>
        </div>
      )}

      {/* Main Quotations Table with detail viewers */}
      <DataTable
        columnas={columns}
        filas={cotizacionesOrdenadas}
        paginacionConfig={{ pageSize: 8 }}
        onView={openQuoteDetail}
        onRowClick={openQuoteDetail}
        getRowClickLabel={(row) => `Abrir cotización ${row.numero_cotizacion}`}
        onDelete={puede('cotizaciones.eliminar') ? handleDelete : undefined}
        canDelete={(row) => (row.estado === 'Pendiente' || row.estado === 'Rechazada') && !facturas.some(factura => factura.cotizacion_id === row.id) && !anticipos.some(anticipo => anticipo.cotizacion_id === row.id)}
        emptyMessage="No hay cotizaciones emitidas en el historial comercial."
        cardGridClassName="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-50/40"
        renderCard={(row) => {
          const cli = clientes.find(c => c.id === row.cliente_id);
          return (
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-bold text-primary">{row.numero_cotizacion}</span>
                <BadgeEstado estadoValor={row.estado} />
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
              {seguimientoCotizacion(row)}
            </div>
          );
        }}
      />

      {/* Creación rápida: cliente + líneas de producto, sin salir a Catálogo. */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Nueva cotización">
          <div className="flex min-h-full items-start justify-center sm:items-center p-3 sm:p-4">
            <div ref={createModalRef} className="bg-white rounded-2xl shadow-xl w-full max-w-3xl border border-gray-100 flex flex-col my-3 sm:my-8 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-primary" />
                  <h2 className="text-base font-bold text-txt-primary">Nueva cotización</h2>
                </div>
                <button
                  type="button"
                  onClick={closeCreate}
                  className="text-txt-secondary hover:text-txt-primary"
                  aria-label="Cerrar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 overflow-y-auto flex-1">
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
                {/* Cliente */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cotizacion-cliente-nombre" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Nombre del cliente</label>
                    <ClientAutocomplete
                      id="cotizacion-cliente-nombre"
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
                    <label htmlFor="cotizacion-cliente-telefono" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Teléfono</label>
                    <input
                      type="tel"
                      id="cotizacion-cliente-telefono"
                      value={createTelefono}
                      onChange={(e) => setCreateTelefono(e.target.value)}
                      placeholder="Opcional"
                      className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="cotizacion-fecha" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Fecha</label>
                    <input
                      type="date"
                      id="cotizacion-fecha"
                      required
                      value={createFecha}
                      onChange={(e) => setCreateFecha(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="cotizacion-vencimiento" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Vencimiento</label>
                    <input type="date" id="cotizacion-vencimiento" min={createFecha} value={createFechaVencimiento} onChange={(e) => setCreateFechaVencimiento(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="cotizacion-condiciones" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Condiciones de pago</label>
                    <input id="cotizacion-condiciones" value={createCondicionesPago} onChange={(e) => setCreateCondicionesPago(e.target.value)} maxLength={200} placeholder="Contado, anticipo del 50%, crédito…" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary" />
                  </div>
                </div>

                {/* Líneas de producto */}
                <div className="space-y-3">
                  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-txt-primary">Agregar productos y servicios</h3>
                        <p className="text-[11px] text-txt-secondary">Cada servicio seleccionado crea un concepto independiente con su propia cantidad, precio y observación.</p>
                      </div>
                      {createLineas.length > 0 && <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-white">{createLineas.length}</span>}
                    </div>
                    <SearchSelect
                      value={productoAgregarId === '' ? '' : String(productoAgregarId)}
                      onChange={seleccionarProductoCotizacion}
                      placeholder="Buscar por código, nombre o categoría…"
                      noResultsLabel="No encontramos más productos disponibles con esa búsqueda."
                      hideDisabledOptions
                      options={productosActivos.map(producto => ({
                        value: String(producto.id),
                        label: `${producto.codigo} · ${producto.nombre}`,
                        description: `${producto.categoria || producto.tipo} · ${formatearMoneda(producto.precio_venta)}${producto.tipo === 'Producto' ? ` · Disponible: ${producto.stock_disponible ?? producto.cantidad_disponible}` : ''}`,
                        searchText: `${producto.codigo} ${producto.nombre} ${producto.categoria || ''} ${producto.tipo}`,
                        disabled: (producto.tipo === 'Producto' && createLineas.some(linea => linea.productoId === producto.id)) || cantidadMaxima(producto) < 1,
                      }))}
                      ariaLabel="Buscar producto o servicio para agregar a la cotización"
                    />
                  </div>

                  <div className="space-y-2">
                    {createLineas.length === 0 && (
                      <div className="rounded-xl border border-dashed border-gray-200 px-4 py-7 text-center text-xs text-txt-secondary">
                        Agrega al menos un producto o servicio.
                      </div>
                    )}
                    {createLineas.map(linea => {
                      const producto = linea.productoId === '' ? undefined : productos.find(p => p.id === linea.productoId);
                      return (
                        <div key={linea.key} className="grid grid-cols-1 sm:grid-cols-[1fr_90px_120px_auto] gap-2 items-center rounded-lg border border-gray-100 bg-gray-50/60 p-3">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-txt-primary">{producto?.nombre}</p>
                            <p className="truncate text-[11px] text-txt-secondary">{producto?.codigo} · {producto?.categoria || producto?.tipo}</p>
                          </div>
                          <input
                            type="number"
                            min={1}
                            max={producto?.tipo === 'Producto' ? cantidadMaxima(producto) : undefined}
                            value={linea.cantidad}
                            onChange={(e) => handleChangeLineaCantidad(linea.key, e.target.value)}
                            className="w-full rounded-lg border border-gray-200 px-2 py-2 text-xs text-txt-primary"
                            placeholder="Cant."
                            aria-label={`Cantidad de ${producto?.nombre}`}
                            title={producto?.tipo === 'Producto' ? `Máximo permitido: ${cantidadMaxima(producto)}` : undefined}
                          />
                          <input
                            type="number"
                            min={costoMinimoDe(producto)}
                            max={producto?.tipo === 'Producto' ? producto.precio_venta : undefined}
                            step="0.01"
                            value={linea.precioUnitario}
                            onChange={(e) => handleChangeLineaPrecio(linea.key, e.target.value)}
                            aria-label={`Precio acordado de ${producto?.nombre}`}
                            className="w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs text-txt-primary"
                            placeholder="Precio acordado"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveLinea(linea.key)}
                            className="justify-self-end text-txt-secondary hover:text-danger"
                            aria-label="Quitar línea"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {producto && <p className="sm:col-span-4 text-[11px] text-primary font-semibold -mt-1">{producto.tipo === 'Servicio' ? `Precio libre · referencia ${formatearMoneda(producto.precio_venta)}.` : `Precio editable · mínimo ${formatearMoneda(costoMinimoDe(producto))} · normal ${formatearMoneda(producto.precio_venta)}.`}</p>}
                          {producto && <LineObservationButton value={linea.descripcionLinea} itemName={producto.nombre} onClick={() => setObservationTarget({ scope: 'create', key: linea.key })} className="w-full sm:col-span-4" />}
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
                  <label className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Observaciones (opcional)</label>
                  <textarea
                    aria-label="Observaciones de la cotización"
                    value={createObservaciones}
                    onChange={(e) => setCreateObservaciones(e.target.value)}
                    rows={2}
                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary"
                  />
                </div>

                {createError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs flex gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                    <span>{createError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeCreate}
                    disabled={createBusy}
                    className="inline-flex w-full items-center justify-center rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-txt-primary transition-colors hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitCreate}
                    disabled={createBusy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark disabled:opacity-60"
                  >
                    {createBusy ? 'Guardando…' : 'Guardar cotización'}
                  </button>
                </div>
                </fieldset>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Details Drill-down Modal */}
      {isDetailOpen && selectedQuote && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Detalle de cotización">
          {/* El scroll vive en el contenedor exterior; este envoltorio con
              min-h-full centra la tarjeta cuando cabe y permite subir hasta la
              cabecera cuando es más alta que la pantalla (evita el recorte que
              produce `items-center` + overflow en el mismo elemento). */}
          <div className="flex min-h-full items-start justify-center sm:items-center p-3 sm:p-4">
            <div ref={detailModalRef} className="bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-gray-100 flex flex-col my-3 sm:my-8 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-primary" />
                <h2 className="text-base font-bold text-txt-primary">
                  Cotización: {selectedQuote.numero_cotizacion}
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
              {/* Header Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Cliente Destinatario</p>
                  <p className="text-sm font-bold text-txt-primary mt-1">
                    {nombreCliente(clientes.find(c => c.id === selectedQuote.cliente_id))}
                  </p>
                  <p className="text-xs text-txt-secondary">
                    {clientes.find(c => c.id === selectedQuote.cliente_id)?.telefono || ''}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Fecha Emisión</p>
                  <p className="text-sm font-bold text-txt-primary mt-1">{selectedQuote.fecha}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Estado Comercial</p>
                  <div className="mt-1">
                    <BadgeEstado estadoValor={selectedQuote.estado} />
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-txt-primary uppercase tracking-wider">Desglose de Ítems</h3>
                {/* Escritorio / tablet: tabla (sin scroll horizontal, las columnas caben). */}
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
                        <td className="px-4 py-3 text-right font-bold text-txt-primary font-mono">{formatearMoneda(selectedQuote.subtotal)}</td>
                      </tr>
                      {selectedQuote.aplica_itbis && <tr className="bg-gray-50/50">
                        <td colSpan={3} />
                        <td className="px-4 py-3 text-right font-bold text-txt-secondary uppercase tracking-wider">ITBIS (18%):</td>
                        <td className="px-4 py-3 text-right font-bold text-txt-primary font-mono">{formatearMoneda(selectedQuote.itbis)}</td>
                      </tr>}
                      <tr className="bg-gray-50/80 font-bold text-sm">
                        <td colSpan={3} />
                        <td className="px-4 py-3 text-right text-primary uppercase tracking-wider">Total General:</td>
                        <td className="px-4 py-3 text-right text-primary font-mono">{formatearMoneda(selectedQuote.total)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Móvil: tarjetas apiladas, todo visible sin scroll horizontal. */}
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
                      <span className="font-mono font-bold text-txt-primary">{formatearMoneda(selectedQuote.subtotal)}</span>
                    </div>
                    {selectedQuote.aplica_itbis && <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-txt-secondary">ITBIS (18%)</span>
                      <span className="font-mono font-bold text-txt-primary">{formatearMoneda(selectedQuote.itbis)}</span>
                    </div>}
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold uppercase tracking-wider text-primary">Total</span>
                      <span className="font-mono font-bold text-primary">{formatearMoneda(selectedQuote.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {(selectedQuote.fecha_vencimiento || selectedQuote.condiciones_pago) && (
                <div className="grid gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4 sm:grid-cols-2">
                  <div><p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Vencimiento</p><p className="mt-1 text-sm font-bold text-txt-primary">{selectedQuote.fecha_vencimiento || 'Sin fecha definida'}</p></div>
                  <div><p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Condiciones de pago</p><p className="mt-1 text-sm font-medium text-txt-primary">{selectedQuote.condiciones_pago || 'Sin condiciones definidas'}</p></div>
                </div>
              )}

              <AnticipoPanel
                anticipos={anticipos}
                clienteId={selectedQuote.cliente_id}
                cotizacionId={selectedQuote.id}
                puede={puede}
                onRefreshData={onRefreshData}
                registroHabilitado={selectedQuote.estado !== 'Rechazada'
                  && !facturas.some(factura => factura.cotizacion_id === selectedQuote.id && factura.estado === 'Emitida')
                  && anticipos.filter(anticipo => anticipo.cotizacion_id === selectedQuote.id && anticipo.estado === 'Activo').reduce((total, anticipo) => total + anticipo.monto, 0) < selectedQuote.total}
                motivoBloqueo={selectedQuote.estado === 'Rechazada'
                  ? 'Una cotización rechazada no admite nuevos anticipos.'
                  : facturas.some(factura => factura.cotizacion_id === selectedQuote.id && factura.estado === 'Emitida')
                    ? 'Esta cotización ya fue facturada y no admite nuevos anticipos.'
                    : 'La cotización ya está cubierta completamente por anticipos activos.'}
                montoMaximo={Math.max(0, selectedQuote.total - anticipos
                  .filter(anticipo => anticipo.cotizacion_id === selectedQuote.id && anticipo.estado === 'Activo')
                  .reduce((total, anticipo) => total + anticipo.monto, 0))}
              />

              {selectedQuote.observaciones && (
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-txt-secondary uppercase tracking-wider">Anotaciones</h3>
                  <p className="text-xs bg-gray-50 p-3 rounded-lg border border-gray-100 leading-relaxed text-txt-primary">
                    {selectedQuote.observaciones}
                  </p>
                </div>
              )}

              {/* Aviso de error al cambiar de estado (p. ej. stock insuficiente). */}
              {estadoError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{estadoError}</span>
                </div>
              )}

              {/* Documento de la cotización. "Descargar PDF" está SIEMPRE disponible
                  (útil cuando el admin cotizó sin número de cliente, que es opcional).
                  "Enviar por WhatsApp" solo aparece en cotizaciones APROBADAS. */}
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-3">
                <div>
                  <p className="text-sm font-bold text-txt-primary">Documento de la cotización</p>
                  <p className="text-xs text-txt-secondary">Descarga el PDF o envíalo directamente al cliente por WhatsApp.</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleDescargarPdf(buildPdfDataFromQuote(selectedQuote))}
                    disabled={pdfBusy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" /> {pdfBusy ? 'Generando…' : 'Descargar PDF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEnviarWhatsApp(selectedQuote)}
                    disabled={pdfBusy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1fb457] disabled:opacity-60"
                  >
                    <MessageCircle className="w-4 h-4" /> Enviar PDF por WhatsApp
                  </button>
                  {buildTicketDataFromQuote(selectedQuote) && (
                    <button
                      type="button"
                      onClick={() => handleAbrirTicket(selectedQuote)}
                      disabled={pdfBusy}
                      aria-label={`Vista previa e impresión del ticket de ${selectedQuote.numero_cotizacion}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 disabled:opacity-60"
                    >
                      <Printer className="w-4 h-4" /> Imprimir ticket
                    </button>
                  )}
                </div>
              </div>

              {/* Aviso de error al generar/enviar el PDF. */}
              {pdfError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{pdfError}</span>
                </div>
              )}

              {/* Generar factura: solo sobre una cotización Aprobada y que no
                  tenga ya una factura generada (se factura una sola vez). */}
              {puede('facturas.crear') && selectedQuote.estado === 'Aprobada' && (
                facturas.some(f => f.cotizacion_id === selectedQuote.id && f.estado === 'Emitida') ? (
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-xs text-txt-secondary flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-primary" />
                    Esta cotización ya tiene una factura generada. Búscala en Facturación.
                  </div>
                ) : facturas.some(f => f.cotizacion_id === selectedQuote.id && f.estado === 'Anulada') ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-center gap-2">
                    <Receipt className="w-4 h-4 shrink-0" />
                    La factura vinculada está anulada. El dueño debe reabrir la cotización antes de corregirla y volver a facturar.
                  </div>
                ) : (
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-3">
                    {facturaError && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs flex gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                        <span>{facturaError}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleGenerarFactura(selectedQuote)}
                      disabled={facturaBusy || selectedQuote.total <= 0}
                      title={selectedQuote.total <= 0 ? 'Una cotización sin saldo no puede facturarse.' : undefined}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark disabled:opacity-60"
                    >
                      <Receipt className="w-4 h-4" /> {facturaBusy ? 'Generando…' : 'Generar factura'}
                    </button>
                  </div>
                )
              )}
              {perfil.rol === 'dueño' && selectedQuote.estado === 'Aprobada'
                && !facturas.some(f => f.cotizacion_id === selectedQuote.id && f.estado === 'Emitida')
                && facturas.some(f => f.cotizacion_id === selectedQuote.id && f.estado === 'Anulada') && (
                <button type="button" onClick={() => { setReabrirError(null); setReabrirQuote(selectedQuote); }} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100"><Clock className="h-4 w-4" /> Reabrir para corregir y refacturar</button>
              )}

              {puede('cotizaciones.editar') && selectedQuote.estado === 'Pendiente' && (
                <div className="pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(selectedQuote)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100"
                  >
                    <Edit2 className="w-4 h-4" /> Editar cotización
                  </button>
                </div>
              )}

              {/* Status Update Actions Footer — todos los botones del mismo tamaño. */}
              {(puede('cotizaciones.cambiar_estado') || puede('cotizaciones.eliminar'))
                && !facturas.some(f => f.cotizacion_id === selectedQuote.id) && (
                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <p className="text-xs text-txt-secondary font-medium">
                    Modifique el estado de la propuesta comercial para el cierre:
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {puede('cotizaciones.cambiar_estado') && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleSetEstado(selectedQuote, 'Aprobada')}
                          disabled={selectedQuote.estado === 'Aprobada'}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-40"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Aprobar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetEstado(selectedQuote, 'Rechazada')}
                          disabled={selectedQuote.estado === 'Rechazada'}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-800 transition-colors hover:bg-rose-100 disabled:opacity-40"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Rechazar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetEstado(selectedQuote, 'Pendiente')}
                          disabled={selectedQuote.estado === 'Pendiente'}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-40"
                        >
                          <Clock className="w-3.5 h-3.5" /> Pendiente
                        </button>
                      </>
                    )}
                    {puede('cotizaciones.eliminar') && (
                      <button
                        type="button"
                        onClick={() => handleDelete(selectedQuote)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2.5 text-xs font-bold text-danger transition-colors hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Eliminar
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
            </div>
          </div>
        </div>
      )}

      {isEditOpen && editingQuote && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Editar cotización">
          <div className="flex min-h-full items-start justify-center sm:items-center p-3 sm:p-4">
            <div ref={editModalRef} className="bg-white rounded-2xl shadow-xl w-full max-w-3xl border border-gray-100 flex flex-col my-3 sm:my-8 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
                <div className="flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-sky-600" />
                  <h2 className="text-base font-bold text-txt-primary">Editar {editingQuote.numero_cotizacion}</h2>
                </div>
                <button type="button" onClick={() => setIsEditOpen(false)} className="text-txt-secondary hover:text-txt-primary" aria-label="Cerrar">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 overflow-y-auto flex-1">
                {/* Cliente y fecha */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="edit-cliente" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Cliente</label>
                    <select
                      id="edit-cliente"
                      value={editClienteId}
                      onChange={e => setEditClienteId(e.target.value === '' ? '' : Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary bg-white"
                    >
                      <option value="">Sin cliente especificado</option>
                      {clientes.filter(c => c.nombre !== 'Cliente sin especificar').map(c => (
                        <option key={c.id} value={c.id}>{c.nombre}{c.telefono ? ` · ${c.telefono}` : ''}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="edit-fecha" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Fecha</label>
                    <input
                      type="date"
                      id="edit-fecha"
                      required
                      value={editFecha}
                      onChange={e => setEditFecha(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-vencimiento" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Vencimiento</label>
                    <input type="date" id="edit-vencimiento" min={editFecha} value={editFechaVencimiento} onChange={e => setEditFechaVencimiento(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="edit-condiciones" className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Condiciones de pago</label>
                    <input id="edit-condiciones" value={editCondicionesPago} onChange={e => setEditCondicionesPago(e.target.value)} maxLength={200} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary" />
                  </div>
                </div>

                {/* Líneas de producto */}
                <div className="space-y-3">
                  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-txt-primary">Productos y servicios</h3>
                        <p className="text-[11px] text-txt-secondary">Cada concepto conserva su propia cantidad, precio y observación.</p>
                      </div>
                      {editLineas.length > 0 && <span className="rounded-full bg-sky-600 px-2.5 py-1 text-[11px] font-bold text-white">{editLineas.length}</span>}
                    </div>
                    <SearchSelect
                      value={editProductoAgregarId === '' ? '' : String(editProductoAgregarId)}
                      onChange={seleccionarProductoEdit}
                      placeholder="Buscar por código, nombre o categoría…"
                      noResultsLabel="No encontramos más productos disponibles con esa búsqueda."
                      hideDisabledOptions
                      options={productosActivos.map(producto => ({
                        value: String(producto.id),
                        label: `${producto.codigo} · ${producto.nombre}`,
                        description: `${producto.categoria || producto.tipo} · ${formatearMoneda(producto.precio_venta)}${producto.tipo === 'Producto' ? ` · Disponible: ${producto.stock_disponible ?? producto.cantidad_disponible}` : ''}`,
                        searchText: `${producto.codigo} ${producto.nombre} ${producto.categoria || ''} ${producto.tipo}`,
                        disabled: producto.tipo === 'Producto' && editLineas.some(linea => linea.productoId === producto.id),
                      }))}
                      ariaLabel="Buscar producto o servicio para agregar"
                    />
                  </div>

                  <div className="space-y-2">
                    {editLineas.length === 0 && (
                      <div className="rounded-xl border border-dashed border-gray-200 px-4 py-7 text-center text-xs text-txt-secondary">
                        Agrega al menos un producto o servicio.
                      </div>
                    )}
                    {editLineas.map(linea => {
                      const producto = linea.productoId === '' ? undefined : productos.find(p => p.id === linea.productoId);
                      return (
                        <div key={linea.key} className="grid grid-cols-1 sm:grid-cols-[1fr_90px_120px_auto] gap-2 items-center rounded-lg border border-gray-100 bg-gray-50/60 p-3">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-txt-primary">{producto?.nombre}</p>
                            <p className="truncate text-[11px] text-txt-secondary">{producto?.codigo} · {producto?.categoria || producto?.tipo}</p>
                          </div>
                          <input
                            type="number"
                            min={1}
                            value={linea.cantidad}
                            onChange={e => handleEditChangeLineaCantidad(linea.key, e.target.value)}
                            className="w-full rounded-lg border border-gray-200 px-2 py-2 text-xs text-txt-primary"
                            placeholder="Cant."
                            aria-label="Cantidad"
                          />
                          <input
                            type="number"
                            min={costoMinimoDeEdit(producto)}
                            max={producto?.tipo === 'Producto' ? producto.precio_venta : undefined}
                            step="0.01"
                            value={linea.precioUnitario}
                            onChange={e => handleEditChangeLineaPrecio(linea.key, e.target.value)}
                            aria-label={`Precio de ${producto?.nombre}`}
                            className="w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs text-txt-primary"
                            placeholder="Precio"
                          />
                          <button type="button" onClick={() => handleEditRemoveLinea(linea.key)} className="justify-self-end text-txt-secondary hover:text-danger" aria-label="Quitar línea">
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {producto && <p className="sm:col-span-4 text-[11px] text-sky-700 font-semibold -mt-1">{producto.tipo === 'Servicio' ? `Precio libre · referencia ${formatearMoneda(producto.precio_venta)}.` : `Precio editable · mínimo ${formatearMoneda(costoMinimoDeEdit(producto))} · normal ${formatearMoneda(producto.precio_venta)}.`}</p>}
                          {producto && <LineObservationButton value={linea.descripcionLinea} itemName={producto.nombre} onClick={() => setObservationTarget({ scope: 'edit', key: linea.key })} className="w-full sm:col-span-4" />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-gray-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-txt-primary">
                      <input type="checkbox" checked={editAplicaItbis} onChange={e => setEditAplicaItbis(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500" />
                      Aplicar ITBIS (18%)
                    </label>
                    <div className="min-w-48 space-y-1 text-xs">
                      <div className="flex justify-between gap-6"><span className="text-txt-secondary">Subtotal</span><span className="font-mono">{formatearMoneda(editSubtotal)}</span></div>
                      {editAplicaItbis && <div className="flex justify-between gap-6"><span className="text-txt-secondary">ITBIS (18%)</span><span className="font-mono">{formatearMoneda(editItbis)}</span></div>}
                      <div className="flex justify-between gap-6 text-base font-bold text-sky-700"><span>Total</span><span className="font-mono">{formatearMoneda(editTotal)}</span></div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">Observaciones (opcional)</label>
                  <textarea
                    aria-label="Observaciones"
                    value={editObservaciones}
                    onChange={e => setEditObservaciones(e.target.value)}
                    rows={2}
                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-txt-primary"
                  />
                </div>

                {editError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs flex gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                    <span>{editError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button type="button" onClick={() => setIsEditOpen(false)} disabled={editBusy} className="inline-flex w-full items-center justify-center rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-txt-primary transition-colors hover:bg-gray-50 disabled:opacity-50">
                    Cancelar
                  </button>
                  <button type="button" onClick={handleSubmitEdit} disabled={editBusy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition-colors hover:bg-sky-700 disabled:opacity-60">
                    {editBusy ? 'Guardando…' : 'Guardar cambios'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <LineObservationDialog
        open={Boolean(observationTarget && observationLine && observationProduct)}
        itemName={observationProduct?.nombre || ''}
        value={observationLine?.descripcionLinea || ''}
        onSave={(value) => {
          if (!observationTarget || !observationLine) return;
          if (observationTarget.scope === 'create') handleChangeLineaDescripcion(observationLine.key, value);
          else handleEditChangeLineaDescripcion(observationLine.key, value);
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
                  onClick={handleImprimirTicket}
                  disabled={isPrintingTicket}
                  aria-label="Imprimir ticket térmico"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-dark disabled:opacity-60"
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
