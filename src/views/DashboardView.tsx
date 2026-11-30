import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Package,
  PackageMinus,
  FileSpreadsheet,
  ArrowRight,
  Calendar,
  Sun,
  Moon,
  Clock,
  Plus,
  Receipt,
  User,
  Download,
  LoaderCircle
} from 'lucide-react';
import { Producto, Entrada, Salida, Cotizacion, Factura, Cliente, Cita, PerfilUsuario, ResumenFinancieroMensual, CategoriaGasto, MetodoPagoGasto } from '../types';
import { formatearMoneda } from '../utils/moneda';
import TarjetaMetrica from '../components/TarjetaMetrica';
import OnboardingChecklist, { PasoOnboarding, DISMISS_KEY_PREFIX } from '../components/OnboardingChecklist';
import { parsearFechaLocal } from '../utils/fecha';
import { StorageManager } from '../data';
import { useConfirm } from '../components/ConfirmDialog';
import { useModalDialog } from '../hooks/useModalDialog';

interface DashboardViewProps {
  id?: string;
  productos: Producto[];
  entradas: Entrada[];
  salidas: Salida[];
  cotizaciones: Cotizacion[];
  facturas: Factura[];
  clientes: Cliente[];
  citas: Cita[];
  onNavigate: (tab: string) => void;
  perfil: PerfilUsuario;
  puede: (permiso: string) => boolean;
}

/** Mismo criterio de color que COLORES_ESTADO_CITA en CitasView.tsx, duplicado
 *  aquí (compacto, solo para el badge de la lista) en vez de compartido entre
 *  vistas — el resto del Dashboard tampoco importa constantes de otras vistas. */
const COLORES_ESTADO_CITA_DASHBOARD: Record<string, string> = {
  Pendiente: 'bg-secondary/25 text-primary-dark',
  Confirmada: 'bg-blue-100 text-blue-800',
  Completada: 'bg-success/15 text-success',
  Cancelada: 'bg-rose-100 text-rose-800'
};

const mesActual = (): string => {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
};

const rangoDelMes = (mes: string) => {
  const [anio, numeroMes] = mes.split('-').map(Number);
  return { desde: `${mes}-01`, hasta: new Date(anio, numeroMes, 0).toISOString().slice(0, 10) };
};

const CATEGORIAS_GASTO: CategoriaGasto[] = ['Nómina', 'Alquiler', 'Servicios', 'Transporte', 'Mantenimiento', 'Mercadeo', 'Suministros', 'Comisiones', 'Otros'];
const METODOS_GASTO: MetodoPagoGasto[] = ['Efectivo', 'Transferencia', 'Tarjeta', 'Cheque', 'Otro'];

export default function DashboardView({
  id,
  productos,
  entradas,
  salidas,
  cotizaciones,
  facturas,
  clientes,
  citas,
  onNavigate,
  perfil,
  puede
}: DashboardViewProps) {
  const { confirm, confirmDialog } = useConfirm();
  const [mesFinanciero, setMesFinanciero] = useState(mesActual);
  const [desdeFinanciero, setDesdeFinanciero] = useState(() => rangoDelMes(mesActual()).desde);
  const [hastaFinanciero, setHastaFinanciero] = useState(() => rangoDelMes(mesActual()).hasta);
  const [resumenFinanciero, setResumenFinanciero] = useState<ResumenFinancieroMensual | null>(null);
  const [diaFinanciero, setDiaFinanciero] = useState('');
  const [cargandoFinanciero, setCargandoFinanciero] = useState(false);
  const [exportandoFinanciero, setExportandoFinanciero] = useState(false);
  const [errorFinanciero, setErrorFinanciero] = useState<string | null>(null);
  const [revisionFinanciera, setRevisionFinanciera] = useState(0);
  const [gastoAbierto, setGastoAbierto] = useState(false);
  const [gastoFecha, setGastoFecha] = useState('');
  const [gastoCategoria, setGastoCategoria] = useState<CategoriaGasto>('Otros');
  const [gastoConcepto, setGastoConcepto] = useState('');
  const [gastoMonto, setGastoMonto] = useState('');
  const [gastoMetodo, setGastoMetodo] = useState<MetodoPagoGasto>('Efectivo');
  const [gastoObservaciones, setGastoObservaciones] = useState('');
  const [gastoBusy, setGastoBusy] = useState(false);
  const dismissKey = perfil.empresaId != null ? `${DISMISS_KEY_PREFIX}${perfil.empresaId}` : null;
  const [isChecklistDismissed, setIsChecklistDismissed] = useState(() =>
    dismissKey ? window.localStorage.getItem(dismissKey) === 'true' : false
  );
  const [gastoError, setGastoError] = useState<string | null>(null);
  const cerrarGasto = () => { if (!gastoBusy) setGastoAbierto(false); };
  const { dialogRef: gastoDialogRef } = useModalDialog<HTMLFormElement>(cerrarGasto, gastoAbierto, !gastoBusy);
  // El resumen financiero incluye ventas, ganancia neta, balance y lista de
  // facturas con cliente/saldo. Requiere `facturas.ver` (mismo permiso que
  // protege esa información en el resto de la app); `reportes.ver` por sí solo
  // ya no basta — el servidor devuelve 403 si falta este segundo permiso.
  const puedeVerResumenFinanciero = Boolean(perfil.empresaId) && puede('reportes.ver') && puede('facturas.ver');
  // Nombre para el saludo: el nombre de la empresa si está disponible, o el
  // usuario del correo como respaldo.
  const nombreSaludo = perfil.empresaNombre?.trim() || perfil.email.split('@')[0] || 'Administrador';

  // Today's date YYYY-MM-DD
  const todayStr = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  useEffect(() => {
    if (!puedeVerResumenFinanciero) return;
    if (!desdeFinanciero || !hastaFinanciero || hastaFinanciero < desdeFinanciero) {
      setResumenFinanciero(null); setErrorFinanciero('La fecha final debe ser igual o posterior a la inicial.'); return;
    }
    let activo = true;
    setCargandoFinanciero(true);
    setErrorFinanciero(null);
    StorageManager.getReporteActividadPeriodo(desdeFinanciero, hastaFinanciero)
      .then((reporte) => {
        if (!activo) return;
        setResumenFinanciero(reporte);
        const hoyPerteneceAlPeriodo = todayStr >= desdeFinanciero && todayStr <= hastaFinanciero;
        const ultimoConActividad = [...reporte.dias].reverse().find((dia) => dia.facturas > 0 || dia.entradas > 0 || dia.salidas > 0 || dia.cobros > 0);
        setDiaFinanciero(hoyPerteneceAlPeriodo ? todayStr : (ultimoConActividad?.fecha ?? reporte.dias[0]?.fecha ?? ''));
      })
      .catch((error) => {
        if (!activo) return;
        setResumenFinanciero(null);
        setErrorFinanciero(error?.message ?? 'No se pudo cargar el resumen financiero.');
      })
      .finally(() => { if (activo) setCargandoFinanciero(false); });
    return () => { activo = false; };
  }, [desdeFinanciero, hastaFinanciero, perfil.sucursalActivaId, puedeVerResumenFinanciero, todayStr, revisionFinanciera]);

  const indicadorDiario = useMemo(() => resumenFinanciero?.dias.find((dia) => dia.fecha === diaFinanciero) ?? null, [resumenFinanciero, diaFinanciero]);
  const diasConActividad = useMemo(() => resumenFinanciero?.dias.filter((dia) => dia.facturas > 0 || dia.entradas > 0 || dia.salidas > 0 || dia.cobros > 0 || dia.gastos_registrados > 0) ?? [], [resumenFinanciero]);
  const gastosDelMes = useMemo(() => [...(resumenFinanciero?.gastos_detalle ?? [])].sort((a, b) => a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : b.id - a.id), [resumenFinanciero]);
  const nombrePeriodoFinanciero = useMemo(() => {
    const formato = (fecha: string) => new Date(`${fecha}T12:00:00`).toLocaleDateString('es-DO', { day: '2-digit', month: 'short', year: 'numeric' });
    return desdeFinanciero === hastaFinanciero ? formato(desdeFinanciero) : `${formato(desdeFinanciero)} al ${formato(hastaFinanciero)}`;
  }, [desdeFinanciero, hastaFinanciero]);

  const seleccionarMes = (mes: string) => {
    if (!mes) return;
    const rango = rangoDelMes(mes); setMesFinanciero(mes); setDesdeFinanciero(rango.desde); setHastaFinanciero(rango.hasta);
  };

  const exportarResumenFinanciero = async () => {
    setExportandoFinanciero(true); setErrorFinanciero(null);
    try { await StorageManager.descargarReporteActividadPeriodo(desdeFinanciero, hastaFinanciero); }
    catch (error) { setErrorFinanciero(error instanceof Error ? error.message : 'No se pudo exportar el período.'); }
    finally { setExportandoFinanciero(false); }
  };

  const abrirGasto = () => {
    setGastoFecha(todayStr >= desdeFinanciero && todayStr <= hastaFinanciero ? todayStr : desdeFinanciero);
    setGastoCategoria('Otros'); setGastoConcepto(''); setGastoMonto(''); setGastoMetodo('Efectivo'); setGastoObservaciones(''); setGastoError(null); setGastoAbierto(true);
  };

  const guardarGasto = async (event: React.FormEvent) => {
    event.preventDefault(); setGastoError(null);
    const monto = Number(gastoMonto);
    if (!gastoFecha || gastoConcepto.trim().length < 3 || !Number.isFinite(monto) || monto <= 0) {
      setGastoError('Completa la fecha, el concepto y un monto mayor que cero.'); return;
    }
    setGastoBusy(true);
    try {
      await StorageManager.registrarGasto({ fecha: gastoFecha, categoria: gastoCategoria, concepto: gastoConcepto.trim(), monto, metodoPago: gastoMetodo, observaciones: gastoObservaciones.trim() || undefined });
      setGastoAbierto(false); setRevisionFinanciera((valor) => valor + 1);
    } catch (error) {
      setGastoError(error instanceof Error ? error.message : 'No se pudo registrar el gasto.');
    } finally { setGastoBusy(false); }
  };

  const anularGasto = async (id: number, concepto: string) => {
    const aceptado = await confirm({ title: 'Anular gasto', message: <>¿Deseas anular el gasto <strong>{concepto}</strong>? Permanecerá visible como parte del historial.</>, confirmLabel: 'Anular gasto', tone: 'danger' });
    if (!aceptado) return;
    setErrorFinanciero(null);
    try { await StorageManager.anularGasto(id); setRevisionFinanciera((valor) => valor + 1); }
    catch (error) { setErrorFinanciero(error instanceof Error ? error.message : 'No se pudo anular el gasto.'); }
  };

  // Date and Time headers
  const formatGreeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) {
      return { text: '¡Buenos días', icon: <Sun className="w-5 h-5 text-secondary" /> };
    } else if (hour >= 12 && hour < 19) {
      return { text: '¡Buenas tardes', icon: <Sun className="w-5 h-5 text-secondary" /> };
    }
    return { text: '¡Buenas noches', icon: <Moon className="w-5 h-5 text-primary-dark" /> };
  }, []);

  const formattedDate = useMemo(() => {
    const value = new Date().toLocaleDateString('es-DO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    return value.charAt(0).toUpperCase() + value.slice(1);
  }, []);

  // Todas las métricas de stock de este bloque son sobre productos físicos —
  // un 'Servicio' nunca tiene stock (ver supabase/tipos_producto.sql); sin
  // este filtro, un servicio con cantidad_disponible=0 por defecto aparecería
  // como falso "agotado"/"bajo stock" e infla las unidades totales.
  const productosFisicos = useMemo(() => productos.filter(p => p.tipo === 'Producto'), [productos]);

  // Basic lists filters
  const bajoStockProductos = useMemo(() => {
    return productosFisicos.filter(p => p.cantidad_disponible <= p.stock_minimo && p.estado === 'Activo');
  }, [productosFisicos]);

  const cotizacionesPendientes = useMemo(() => {
    return cotizaciones.filter(c => c.estado === 'Pendiente');
  }, [cotizaciones]);

  // Today's statistics calculations
  const totalStock = useMemo(() => {
    return productosFisicos.reduce((acc, p) => acc + p.cantidad_disponible, 0);
  }, [productosFisicos]);

  const totalProductos = productosFisicos.length;

  // Primeros pasos: se derivan de datos que ya están cargados (nunca se
  // guardan) — cada paso solo aparece si el usuario tiene permiso para
  // completarlo, salvo "primera venta" que usa el mismo criterio sin-gate
  // que ya tiene la ruta /catalogo.
  const pasosOnboarding: PasoOnboarding[] = useMemo(() => {
    const pasos: PasoOnboarding[] = [];
    if (puede('empresa.editar')) {
      pasos.push({ clave: 'logo', etiqueta: 'Sube el logo de tu empresa', hecho: Boolean(perfil.empresaLogoUrl), ruta: 'empresa' });
    }
    if (puede('productos.crear')) {
      pasos.push({ clave: 'producto', etiqueta: 'Agrega tu primer producto o servicio', hecho: productos.length > 0, ruta: 'inventario' });
    }
    pasos.push({
      clave: 'venta',
      etiqueta: 'Registra tu primera venta',
      hecho: cotizaciones.length > 0 || facturas.length > 0,
      ruta: 'catalogo'
    });
    return pasos;
  }, [puede, perfil.empresaLogoUrl, productos.length, cotizaciones.length, facturas.length]);

  const cerrarChecklist = async () => {
    const ok = await confirm({ title: '¿Ocultar primeros pasos?', message: 'Puedes volver a verlos con el botón "Ver primeros pasos" en el panel principal.', confirmLabel: 'Ocultar', tone: 'warning' });
    if (!ok) return;
    if (dismissKey) window.localStorage.setItem(dismissKey, 'true');
    setIsChecklistDismissed(true);
  };

  const reabrirChecklist = () => {
    if (dismissKey) window.localStorage.removeItem(dismissKey);
    setIsChecklistDismissed(false);
  };

  const stockHealthPercent = useMemo(() => {
    if (totalProductos === 0) return 100;
    return Math.round(((totalProductos - bajoStockProductos.length) / totalProductos) * 100);
  }, [totalProductos, bajoStockProductos]);

  const bajoStockCount = bajoStockProductos.length;

  const entradasHoy = useMemo(() => {
    return entradas.filter(e => e.fecha === todayStr || e.creado_en?.startsWith(todayStr));
  }, [entradas, todayStr]);

  const cantEntradasHoy = useMemo(() => {
    return entradasHoy.reduce((acc, e) => acc + e.cantidad, 0);
  }, [entradasHoy]);

  const salidasHoy = useMemo(() => {
    return salidas.filter(s => s.fecha === todayStr || s.creado_en?.startsWith(todayStr));
  }, [salidas, todayStr]);

  const cantSalidasHoy = useMemo(() => {
    return salidasHoy.reduce((acc, s) => acc + s.cantidad, 0);
  }, [salidasHoy]);

  const cantCotizacionesPendientes = cotizacionesPendientes.length;

  const montoCotizacionesPendientes = useMemo(() => {
    return cotizacionesPendientes.reduce((acc, c) => acc + c.total, 0);
  }, [cotizacionesPendientes]);

  // Facturas Emitidas con saldo pendiente > 0 (ver supabase/pagos_factura.sql
  // — saldo_pendiente es derivado, nunca almacenado).
  const facturasPorCobrar = useMemo(() => {
    return facturas.filter(f => f.estado === 'Emitida' && (f.saldo_pendiente ?? f.total) > 0);
  }, [facturas]);

  const montoPorCobrar = useMemo(() => {
    return facturasPorCobrar.reduce((acc, f) => acc + (f.saldo_pendiente ?? f.total), 0);
  }, [facturasPorCobrar]);

  const facturasHoy = useMemo(() => {
    return facturas.filter(f => f.fecha === todayStr && f.estado === 'Emitida');
  }, [facturas, todayStr]);

  const montoVentasHoy = useMemo(() => {
    return facturasHoy.reduce((acc, f) => acc + f.total, 0);
  }, [facturasHoy]);

  const citasHoy = useMemo(() => {
    return citas.filter(c => c.fecha === todayStr && c.estado !== 'Cancelada');
  }, [citas, todayStr]);

  // Próximas citas (hoy en adelante, sin canceladas), ordenadas por horario —
  // mismo criterio de orden que citasOrdenadas en CitasView.tsx.
  const proximasCitas = useMemo(() => {
    return citas
      .filter(c => c.fecha >= todayStr && c.estado !== 'Cancelada')
      .slice()
      .sort((a, b) => {
        if (a.fecha !== b.fecha) return a.fecha < b.fecha ? -1 : 1;
        if (a.hora_inicio !== b.hora_inicio) return a.hora_inicio < b.hora_inicio ? -1 : 1;
        return a.id - b.id;
      })
      .slice(0, 5);
  }, [citas, todayStr]);

  const facturasPrioritarias = useMemo(() => {
    return facturasPorCobrar
      .slice()
      .sort((a, b) => parsearFechaLocal(a.fecha).getTime() - parsearFechaLocal(b.fecha).getTime())
      .slice(0, 4);
  }, [facturasPorCobrar]);

  const cotizacionesPrioritarias = useMemo(() => {
    return cotizacionesPendientes
      .slice()
      .sort((a, b) => parsearFechaLocal(a.fecha).getTime() - parsearFechaLocal(b.fecha).getTime())
      .slice(0, 4);
  }, [cotizacionesPendientes]);

  const inventarioCritico = useMemo(() => {
    return bajoStockProductos
      .slice()
      .sort((a, b) => {
        if ((a.cantidad_disponible === 0) !== (b.cantidad_disponible === 0)) {
          return a.cantidad_disponible === 0 ? -1 : 1;
        }
        return (a.cantidad_disponible - a.stock_minimo) - (b.cantidad_disponible - b.stock_minimo);
      })
      .slice(0, 6);
  }, [bajoStockProductos]);

  // Actividad de ventas: Cotizaciones + Facturas (Entradas/Salidas pasan a la
  // sección secundaria de Inventario, ver más abajo).
  const ventasRecientes = useMemo(() => {
    const moves: Array<{
      id: string;
      tipo: 'Cotizacion' | 'Factura';
      nombre: string;
      subtitulo: string;
      fecha: string;
      montoOrMotivo: string;
      cantidad: string;
      badgeColor: 'success' | 'danger' | 'warning' | 'info';
      detalle: string;
    }> = [];

    cotizaciones.forEach(c => {
      const cl = clientes.find(cli => cli.id === c.cliente_id);
      // `cl` puede faltar si el cliente fue eliminado después de cotizar.
      moves.push({
        id: `c-${c.id}`,
        tipo: 'Cotizacion',
        nombre: cl ? cl.nombre : 'Cliente desconocido',
        subtitulo: c.numero_cotizacion,
        fecha: c.creado_en || `${c.fecha}T12:00:00Z`,
        montoOrMotivo: `Total: ${formatearMoneda(c.total)}`,
        cantidad: c.estado === 'Aprobada' ? 'Aprobada' : c.estado === 'Rechazada' ? 'Rechazada' : 'Pendiente',
        badgeColor: c.estado === 'Aprobada' ? 'success' : c.estado === 'Rechazada' ? 'danger' : 'warning',
        detalle: `Fec: ${c.fecha}`
      });
    });

    facturas.forEach(f => {
      const cl = clientes.find(cli => cli.id === f.cliente_id);
      moves.push({
        id: `f-${f.id}`,
        tipo: 'Factura',
        nombre: cl ? cl.nombre : 'Cliente desconocido',
        subtitulo: f.numero_factura,
        fecha: f.creado_en || `${f.fecha}T12:00:00Z`,
        montoOrMotivo: `Total: ${formatearMoneda(f.total)}`,
        cantidad: f.estado === 'Emitida' ? 'Emitida' : 'Anulada',
        badgeColor: f.estado === 'Emitida' ? 'success' : 'danger',
        detalle: `Fec: ${f.fecha}`
      });
    });

    // Sort by date desc
    return moves.sort((a, b) => parsearFechaLocal(b.fecha).getTime() - parsearFechaLocal(a.fecha).getTime());
  }, [cotizaciones, facturas, clientes]);

  const filteredVentas = useMemo(() => ventasRecientes.slice(0, 6), [ventasRecientes]);
  const formatMovementTime = (isoString: string) => {
    try {
      const date = parsearFechaLocal(isoString);
      return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + ' - ' +
             date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    } catch {
      return isoString;
    }
  };

  // Visibilidad de KPIs según permisos del usuario
  // dashboard.kpis controla si el empleado ve métricas agregadas del negocio
  const verKpis = puede('dashboard.kpis');
  const verCot = verKpis && puede('cotizaciones.ver');
  const verFac = verKpis && puede('facturas.ver');
  const verCit = verKpis && puede('citas.ver');
  const verProd = verKpis && puede('productos.ver');
  const verEnt = verKpis && puede('entradas.ver');
  const verSal = verKpis && puede('salidas.ver');

  const nKpiPrimario = (verCot ? 1 : 0) + (verFac ? 2 : 0) + (verCit ? 1 : 0);
  const colsKpiPrimario = nKpiPrimario >= 4 ? 'grid-cols-2 lg:grid-cols-4'
    : nKpiPrimario === 3 ? 'grid-cols-2 lg:grid-cols-3'
    : nKpiPrimario === 2 ? 'grid-cols-2' : 'grid-cols-1';

  const nKpiInventario = (verProd ? 2 : 0) + (verEnt ? 1 : 0) + (verSal ? 1 : 0);
  const colsKpiInventario = nKpiInventario >= 4 ? 'grid-cols-2 lg:grid-cols-4'
    : nKpiInventario === 3 ? 'grid-cols-2 lg:grid-cols-3'
    : nKpiInventario === 2 ? 'grid-cols-2' : 'grid-cols-1';

  return (
    <div id={id || 'dashboard-view'} className="relative flex w-full flex-col gap-6">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
        <Package className="h-3.5 w-3.5" />
        <span>{perfil.empresaNombre || 'Pymex'}</span>
        <span className="text-secondary">·</span>
        <span>Control diario</span>
      </div>

      {/* 1. Encabezado moderno */}
      <div className="relative overflow-hidden rounded-[2rem] border border-gray-200 bg-white/95 p-5 shadow-[0_10px_30px_rgba(114,64,128,0.05)]">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-secondary to-secondary" />
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl ring-1 ${perfil.empresaLogoUrl ? 'bg-white ring-gray-200' : 'bg-primary/10 text-primary ring-primary/10'}`}>
              {perfil.empresaLogoUrl ? (
                <img src={perfil.empresaLogoUrl} alt={perfil.empresaNombre ?? 'Logo'} className="h-full w-full object-contain" />
              ) : (
                formatGreeting.icon
              )}
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary ring-1 ring-gray-200">
                <Package className="h-3.5 w-3.5" />
                <span>{perfil.empresaNombre || 'Pymex'}</span>
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-txt-primary sm:text-2xl">
                  {formatGreeting.text}, <span className="text-primary">{nombreSaludo}</span>!
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-txt-secondary">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  <span>{formattedDate}</span>
                </p>
                <p className="mt-2 max-w-xl text-xs leading-5 text-txt-secondary">
                  Seguimiento de ventas, cotizaciones y citas.
                </p>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 md:justify-end">
            {puede('cotizaciones.crear') && puede('productos.ver') && (
              <button
                type="button"
                onClick={() => {
                  window.sessionStorage.setItem('pymex_abrir_nueva_cotizacion', '1');
                  onNavigate('cotizaciones');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-primary/20 transition-colors hover:bg-primary-dark"
              >
                <Plus className="h-3.5 w-3.5" />
                Nueva cotización
              </button>
            )}
            {puede('facturas.ver') && puede('facturas.crear') && (
              <button
                type="button"
                onClick={() => {
                  window.sessionStorage.setItem('pymex_abrir_nueva_factura', '1');
                  onNavigate('facturas');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-txt-primary transition-colors hover:bg-gray-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Nueva factura
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 1.5 Primeros pasos — se autooculta cuando no quedan pasos pendientes. */}
      {perfil.empresaId != null && !isChecklistDismissed && (
        <OnboardingChecklist pasos={pasosOnboarding} onNavigate={onNavigate} onCerrar={() => void cerrarChecklist()} />
      )}
      {perfil.empresaId != null && isChecklistDismissed && pasosOnboarding.some((p) => !p.hecho) && (
        <button type="button" onClick={reabrirChecklist} className="w-full rounded-2xl border border-dashed border-primary/30 py-2.5 text-xs font-semibold text-primary hover:bg-primary/5">
          Ver primeros pasos
        </button>
      )}

      {puedeVerResumenFinanciero && <section className="order-last overflow-hidden rounded-[2rem] border border-gray-200 bg-white/95 shadow-[0_10px_30px_rgba(114,64,128,0.05)]">
        <div className="border-b border-gray-100 bg-gradient-to-r from-primary/[0.07] to-secondary/[0.08] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /><h2 className="text-lg font-extrabold text-txt-primary">Control financiero por período</h2></div>
              <p className="mt-1 text-xs leading-5 text-txt-secondary">Informe automático de toda la actividad de {resumenFinanciero?.sucursal?.nombre ?? 'la sucursal activa'}.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
              <label className="flex h-10 w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 sm:w-auto"><Calendar className="h-4 w-4 text-primary" /><span className="text-[11px] font-bold uppercase text-txt-secondary">Mes</span><input type="month" value={mesFinanciero} max={mesActual()} onChange={(event) => seleccionarMes(event.target.value)} className="bg-transparent text-xs font-bold text-txt-primary outline-none" /></label>
              <label className="flex h-10 w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 sm:w-auto"><span className="text-[11px] font-bold uppercase text-txt-secondary">Desde</span><input type="date" value={desdeFinanciero} max={hastaFinanciero} onChange={(event) => setDesdeFinanciero(event.target.value)} className="bg-transparent text-xs font-bold text-txt-primary outline-none" /></label>
              <label className="flex h-10 w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 sm:w-auto"><span className="text-[11px] font-bold uppercase text-txt-secondary">Hasta</span><input type="date" value={hastaFinanciero} min={desdeFinanciero} onChange={(event) => setHastaFinanciero(event.target.value)} className="bg-transparent text-xs font-bold text-txt-primary outline-none" /></label>
              {puede('gastos.crear') && <button type="button" onClick={abrirGasto} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-primary/20 bg-white px-4 text-xs font-bold text-primary hover:bg-primary/5 sm:w-auto"><Plus className="h-4 w-4" />Registrar gasto</button>}
              <button type="button" onClick={exportarResumenFinanciero} disabled={cargandoFinanciero || exportandoFinanciero || !resumenFinanciero} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-white shadow-sm hover:bg-primary-dark disabled:opacity-50 sm:w-auto">{exportandoFinanciero ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}Descargar reporte Excel</button>
            </div>
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/80 px-3 py-2 text-[11px] leading-4 text-sky-800"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>La ganancia estimada usa el costo de las unidades vendidas. El balance estimado incluye cobros por cualquier método y resta todas las entradas valorizadas, incluso inventario inicial; es control operativo sin ITBIS ni obligaciones fiscales.</span></div>
        </div>

        {errorFinanciero && <div className="m-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"><AlertTriangle className="h-4 w-4 shrink-0" />{errorFinanciero}</div>}
        {cargandoFinanciero ? <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-txt-secondary"><LoaderCircle className="h-5 w-5 animate-spin text-primary" />Cargando {nombrePeriodoFinanciero}…</div> : resumenFinanciero && <div className="space-y-6 p-5 sm:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Ventas registradas', value: resumenFinanciero.resumen.ventas, detail: `${resumenFinanciero.resumen.facturas_emitidas} facturas, cobradas o pendientes`, tone: 'text-emerald-600 bg-emerald-50' },
              { label: 'Dinero cobrado', value: resumenFinanciero.resumen.cobros, detail: `${formatearMoneda(resumenFinanciero.resumen.saldo_pendiente)} pendiente por cobrar`, tone: 'text-sky-600 bg-sky-50' },
              { label: 'Costo de productos vendidos', value: resumenFinanciero.resumen.costo_ventas, detail: 'Solo el costo estimado de lo que se vendió', tone: 'text-amber-700 bg-amber-50' },
              { label: 'Gastos del negocio', value: resumenFinanciero.resumen.gastos, detail: `${resumenFinanciero.resumen.gastos_registrados} gastos activos`, tone: 'text-orange-700 bg-orange-50' },
              { label: 'Ganancia neta estimada', value: resumenFinanciero.resumen.utilidad_neta, detail: 'Ventas − costo vendido − gastos', tone: resumenFinanciero.resumen.utilidad_neta >= 0 ? 'text-primary bg-primary/10' : 'text-rose-600 bg-rose-50' },
              { label: 'Balance estimado', value: resumenFinanciero.resumen.flujo_caja, detail: 'Cobros − entradas valorizadas − gastos', tone: resumenFinanciero.resumen.flujo_caja >= 0 ? 'text-teal-700 bg-teal-50' : 'text-rose-600 bg-rose-50' },
            ].map((item) => <article key={item.label} className="rounded-2xl border border-gray-100 p-4"><div className={`inline-flex rounded-lg px-2 py-1 text-[11px] font-bold uppercase tracking-wider ${item.tone}`}>{item.label}</div><p className="mt-3 text-xl font-extrabold tracking-tight text-txt-primary">{formatearMoneda(item.value)}</p><p className="mt-1 text-[11px] text-txt-secondary">{item.detail}</p></article>)}
          </div>

          <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h3 className="text-sm font-bold text-txt-primary">Anticipos y métodos de cobro</h3><p className="mt-0.5 text-[11px] text-txt-secondary">Situación actual de los anticipos recibidos durante el período.</p></div>
              <div className="grid grid-cols-2 gap-3 text-right text-xs sm:grid-cols-4">
                <div><p className="text-txt-secondary">Pagos de facturas</p><p className="font-mono font-bold text-primary">{formatearMoneda(resumenFinanciero.resumen.cobros_facturas)}</p></div>
                <div><p className="text-txt-secondary">Recibidos</p><p className="font-mono font-bold text-primary">{formatearMoneda(resumenFinanciero.resumen.anticipos_recibidos)}</p></div>
                <div><p className="text-txt-secondary">Aplicados</p><p className="font-mono font-bold text-primary">{formatearMoneda(resumenFinanciero.resumen.anticipos_aplicados)}</p></div>
                <div><p className="text-txt-secondary">Disponibles</p><p className="font-mono font-bold text-primary">{formatearMoneda(resumenFinanciero.resumen.anticipos_disponibles)}</p></div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">{resumenFinanciero.cobros_por_metodo.length === 0 ? <span className="text-xs text-txt-secondary">No hubo cobros en este período.</span> : resumenFinanciero.cobros_por_metodo.map(item => <span key={item.metodo} className="rounded-full border border-sky-100 bg-white px-3 py-1.5 text-xs font-semibold text-txt-primary">{item.metodo}: {formatearMoneda(item.monto)}</span>)}</div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {[['Cotizaciones', resumenFinanciero.actividad.cotizaciones], ['Citas', resumenFinanciero.actividad.citas], ['Anticipos', resumenFinanciero.actividad.anticipos], ['Transferencias', resumenFinanciero.actividad.transferencias], ['Clientes nuevos', resumenFinanciero.actividad.clientes_nuevos], ['Productos nuevos', resumenFinanciero.actividad.productos_nuevos]].map(([etiqueta, valor]) => <div key={String(etiqueta)} className="rounded-xl border border-gray-100 bg-gray-50/70 px-3 py-2.5 text-center"><p className="text-lg font-extrabold text-primary">{valor}</p><p className="text-[11px] font-bold uppercase tracking-wider text-txt-secondary">{etiqueta}</p></div>)}
          </div>

          <div className="grid gap-5 xl:grid-cols-[0.75fr_1.25fr]">
            <article className="rounded-2xl border border-gray-200 bg-gray-50/60 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-bold text-txt-primary">Resultado diario</h3><p className="mt-0.5 text-[11px] text-txt-secondary">Selecciona un día del período</p></div><select aria-label="Día del resultado financiero" value={diaFinanciero} onChange={(event) => setDiaFinanciero(event.target.value)} className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-bold text-txt-primary outline-none focus:border-primary">{resumenFinanciero.dias.map((dia) => <option key={dia.fecha} value={dia.fecha}>{new Date(`${dia.fecha}T12:00:00`).toLocaleDateString('es-DO', { day: 'numeric', month: 'short' })}</option>)}</select></div>
              {indicadorDiario && <div className="mt-5">
                <div className={`rounded-2xl border p-4 ${indicadorDiario.utilidad_neta >= 0 ? 'border-emerald-100 bg-emerald-50/70' : 'border-rose-100 bg-rose-50/70'}`}><p className="text-[11px] font-bold uppercase tracking-wider text-txt-secondary">Ganancia neta estimada del día</p><p className={`mt-2 text-3xl font-extrabold ${indicadorDiario.utilidad_neta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatearMoneda(indicadorDiario.utilidad_neta)}</p><p className="mt-1 text-[11px] text-txt-secondary">{indicadorDiario.facturas} facturas · {indicadorDiario.gastos_registrados} gastos</p></div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4"><div className="rounded-xl bg-white p-2.5"><dt className="text-[9px] font-bold uppercase text-txt-secondary">Ventas registradas</dt><dd className="mt-1 text-xs font-bold text-emerald-600">{formatearMoneda(indicadorDiario.ventas)}</dd></div><div className="rounded-xl bg-white p-2.5"><dt className="text-[9px] font-bold uppercase text-txt-secondary">Costo vendido</dt><dd className="mt-1 text-xs font-bold text-amber-700">{formatearMoneda(indicadorDiario.costo_ventas)}</dd></div><div className="rounded-xl bg-white p-2.5"><dt className="text-[9px] font-bold uppercase text-txt-secondary">Gastos</dt><dd className="mt-1 text-xs font-bold text-orange-700">{formatearMoneda(indicadorDiario.gastos)}</dd></div><div className="rounded-xl bg-white p-2.5"><dt className="text-[9px] font-bold uppercase text-txt-secondary">Balance estimado</dt><dd className="mt-1 text-xs font-bold text-teal-700">{formatearMoneda(indicadorDiario.flujo_caja)}</dd></div></dl>
              </div>}
            </article>

            <article className="overflow-hidden rounded-2xl border border-gray-200">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3"><div><h3 className="text-sm font-bold text-txt-primary">Registro diario: {nombrePeriodoFinanciero}</h3><p className="text-[11px] text-txt-secondary">Días que tuvieron ventas, cobros o movimientos</p></div>{resumenFinanciero.comparacion.variacion_ventas_porcentaje == null ? <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-bold text-txt-secondary">Sin período anterior comparable</span> : <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${resumenFinanciero.comparacion.variacion_ventas_porcentaje >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{resumenFinanciero.comparacion.variacion_ventas_porcentaje >= 0 ? '+' : ''}{resumenFinanciero.comparacion.variacion_ventas_porcentaje}% ventas vs. período anterior</span>}</div>
              <div className="overflow-auto sm:max-h-72"><table className="w-full min-w-[760px] text-left text-xs"><thead className="sticky top-0 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-txt-secondary"><tr><th className="px-3 py-2.5">Día</th><th className="px-3 py-2.5 text-right">Ventas registradas</th><th className="px-3 py-2.5 text-right">Costo vendido</th><th className="px-3 py-2.5 text-right">Gastos</th><th className="px-3 py-2.5 text-right">Ganancia estimada</th><th className="px-3 py-2.5 text-right">Balance estimado</th></tr></thead><tbody className="divide-y divide-gray-100">{diasConActividad.length === 0 ? <tr><td colSpan={6} className="px-4 py-12 text-center text-txt-secondary">No hay actividad registrada en este período.</td></tr> : [...diasConActividad].reverse().map((dia) => <tr key={dia.fecha} onClick={() => setDiaFinanciero(dia.fecha)} className={`cursor-pointer transition hover:bg-primary/[0.03] ${dia.fecha === diaFinanciero ? 'bg-primary/[0.05]' : ''}`}><td className="px-3 py-3 font-bold text-txt-primary">{new Date(`${dia.fecha}T12:00:00`).toLocaleDateString('es-DO', { day: '2-digit', month: 'short' })}</td><td className="px-3 py-3 text-right font-mono text-emerald-600">{formatearMoneda(dia.ventas)}</td><td className="px-3 py-3 text-right font-mono text-amber-700">{formatearMoneda(dia.costo_ventas)}</td><td className="px-3 py-3 text-right font-mono text-orange-700">{formatearMoneda(dia.gastos)}</td><td className={`px-3 py-3 text-right font-mono font-bold ${dia.utilidad_neta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatearMoneda(dia.utilidad_neta)}</td><td className={`px-3 py-3 text-right font-mono ${dia.flujo_caja >= 0 ? 'text-teal-700' : 'text-rose-600'}`}>{formatearMoneda(dia.flujo_caja)}</td></tr>)}</tbody></table></div>
            </article>
          </div>

          <article className="overflow-hidden rounded-2xl border border-gray-200">
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3"><div><h3 className="text-sm font-bold text-txt-primary">Gastos del período</h3><p className="text-[11px] text-txt-secondary">Los anulados permanecen visibles y no afectan la utilidad.</p></div>{puede('gastos.crear') && <button type="button" onClick={abrirGasto} className="text-xs font-bold text-primary hover:underline">Registrar gasto</button>}</div>
            <div className="overflow-auto sm:max-h-64"><table className="w-full min-w-[650px] text-left text-xs"><thead className="sticky top-0 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-txt-secondary"><tr><th className="px-3 py-2.5">Fecha</th><th className="px-3 py-2.5">Categoría</th><th className="px-3 py-2.5">Concepto</th><th className="px-3 py-2.5">Método</th><th className="px-3 py-2.5 text-right">Monto</th><th className="px-3 py-2.5 text-right">Estado</th></tr></thead><tbody className="divide-y divide-gray-100">{gastosDelMes.length === 0 ? <tr><td colSpan={6} className="px-4 py-10 text-center text-txt-secondary">No hay gastos registrados en este mes.</td></tr> : gastosDelMes.map((gasto) => <tr key={gasto.id} className={gasto.estado === 'Anulado' ? 'opacity-50' : 'transition-colors hover:bg-gray-50/50'}><td className="px-3 py-3 font-mono">{gasto.fecha}</td><td className="px-3 py-3">{gasto.categoria}</td><td className="px-3 py-3 font-semibold text-txt-primary">{gasto.concepto}</td><td className="px-3 py-3 text-txt-secondary">{gasto.metodo_pago}</td><td className="px-3 py-3 text-right font-mono font-bold">{formatearMoneda(gasto.monto)}</td><td className="px-3 py-3 text-right">{gasto.estado === 'Activo' && puede('gastos.anular') ? <button type="button" onClick={() => anularGasto(gasto.id, gasto.concepto)} className="font-bold text-rose-600 hover:underline">Anular</button> : <span className="text-txt-secondary">{gasto.estado}</span>}</td></tr>)}</tbody></table></div>
          </article>
        </div>}
      </section>}

      {/* 2. Tarjetas de estadísticas — negocio (primario): visibles según
          los permisos que el dueño haya asignado al usuario. */}
      {nKpiPrimario > 0 && (
        <div className={`grid gap-4 ${colsKpiPrimario}`}>
          {verCot && (
            <TarjetaMetrica
              titulo="Cotizaciones Pendientes"
              valor={`${cantCotizacionesPendientes} cot.`}
              iconName="FileSpreadsheet"
              colorVariante="amber"
              subtexto={`Monto pendiente: ${formatearMoneda(montoCotizacionesPendientes)}`}
              indicador={cantCotizacionesPendientes > 0 ? 'Revisión' : 'Al día'}
              indicadorTipo={cantCotizacionesPendientes > 0 ? 'warning' : 'neutral'}
            />
          )}
          {verFac && (
            <TarjetaMetrica
              titulo="Facturas por Cobrar"
              valor={`${facturasPorCobrar.length} fact.`}
              iconName="Wallet"
              colorVariante={facturasPorCobrar.length > 0 ? 'amber' : 'success'}
              subtexto={`Saldo pendiente: ${formatearMoneda(montoPorCobrar)}`}
              indicador={facturasPorCobrar.length > 0 ? 'Cobrar' : 'Al día'}
              indicadorTipo={facturasPorCobrar.length > 0 ? 'warning' : 'success'}
            />
          )}
          {verCit && (
            <TarjetaMetrica
              titulo="Citas de Hoy"
              valor={`${citasHoy.length} cita${citasHoy.length === 1 ? '' : 's'}`}
              iconName="Calendar"
              colorVariante="primary"
              subtexto="Agenda de servicios"
              indicador={citasHoy.length > 0 ? 'Hoy' : 'Sin citas'}
              indicadorTipo={citasHoy.length > 0 ? 'info' : 'neutral'}
            />
          )}
          {verFac && (
            <TarjetaMetrica
              titulo="Ventas de Hoy"
              valor={formatearMoneda(montoVentasHoy)}
              iconName="TrendingUp"
              colorVariante="emerald"
              subtexto={`${facturasHoy.length} facturas emitidas`}
              indicador="Hoy"
              indicadorTipo="info"
            />
          )}
        </div>
      )}

      {/* Contenido primario: próximas citas + actividad de ventas */}
      {(verCit || verCot || verFac) && (
      <div className={`grid gap-6 ${verCit && (verCot || verFac) ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>

        {/* Próximas citas */}
        {verCit && <div className="flex flex-col justify-between space-y-4 rounded-[2rem] border border-gray-200 bg-white/95 p-5 shadow-[0_10px_30px_rgba(114,64,128,0.05)] sm:h-full">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-txt-primary">
                  <Calendar className="w-4.5 h-4.5 text-primary" />
                  Próximas Citas
                </h3>
                <p className="text-[11px] text-txt-secondary">Agenda de servicios</p>
              </div>
            </div>

            <div className="space-y-3">
              {proximasCitas.length === 0 ? (
                <div className="py-12 text-center text-xs text-txt-secondary italic">
                  No hay citas próximas.
                </div>
              ) : (
                proximasCitas.map(cita => {
                  const cl = clientes.find(c => c.id === cita.cliente_id);
                  const estiloEstado = COLORES_ESTADO_CITA_DASHBOARD[cita.estado] || COLORES_ESTADO_CITA_DASHBOARD.Pendiente;
                  return (
                    <div
                      key={cita.id}
                      className="flex items-center justify-between rounded-2xl border border-gray-200/80 bg-gray-50/80 p-2.5 transition-all duration-300 hover:scale-[1.01] hover:bg-white hover:shadow-[0_4px_12px_rgba(0,0,0,0.02)]"
                    >
                      <div className="flex items-center gap-3 truncate pr-1">
                        <div className="p-2 rounded-xl shrink-0 border bg-purple-100 text-primary-dark border-gray-200">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <h4 className="font-semibold text-txt-primary text-xs truncate max-w-[130px] sm:max-w-[180px]" title={cita.titulo}>
                            {cita.titulo}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[9px] text-txt-secondary mt-0.5">
                            <span className="truncate">{cl ? cl.nombre : 'Sin cliente'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 pl-1">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold ${estiloEstado}`}>
                          {cita.estado}
                        </span>
                        <p className="text-[8px] font-mono text-txt-secondary mt-0.5">
                          {cita.fecha} · {cita.hora_inicio}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-50 mt-4 flex items-center justify-end text-xs font-medium">
            <button
              type="button"
              onClick={() => onNavigate('citas')}
              className="text-primary-dark hover:underline"
            >
              Ver agenda completa
            </button>
          </div>
        </div>}

        {/* Actividad de ventas */}
        {(verCot || verFac) && <div className="flex flex-col justify-between space-y-4 rounded-[2rem] border border-gray-200 bg-white/95 p-5 shadow-[0_10px_30px_rgba(114,64,128,0.05)] sm:h-full">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-txt-primary">
                  <Clock className="w-4.5 h-4.5 text-primary" />
                  Actividad de Ventas
                </h3>
                <p className="text-[11px] text-txt-secondary">Cotizaciones y facturas recientes</p>
              </div>
            </div>

            <div className="space-y-3">
              {filteredVentas.length === 0 ? (
                <div className="py-12 text-center text-xs text-txt-secondary italic">
                  No se registraron ventas todavía.
                </div>
              ) : (
                filteredVentas.map(move => {
                  return (
                    <div
                      key={move.id}
                      className="flex items-center justify-between rounded-2xl border border-gray-200/80 bg-gray-50/80 p-2.5 transition-all duration-300 hover:scale-[1.01] hover:bg-white hover:shadow-[0_4px_12px_rgba(0,0,0,0.02)]"
                    >
                      <div className="flex items-center gap-3 truncate pr-1">
                        <div className={`p-2 rounded-xl shrink-0 border ${
                          move.tipo === 'Factura'
                            ? 'bg-purple-100 text-primary-dark border-gray-200'
                            : 'bg-rose-50 text-primary-dark border-secondary/50'
                        }`}>
                          {move.tipo === 'Factura' ? (
                            <Receipt className="w-4 h-4" />
                          ) : (
                            <FileSpreadsheet className="w-4 h-4" />
                          )}
                        </div>
                        <div className="truncate">
                          <h4 className="font-semibold text-txt-primary text-xs truncate max-w-[130px] sm:max-w-[180px]" title={move.nombre}>
                            {move.nombre}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[9px] text-txt-secondary mt-0.5">
                            <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-gray-100">{move.subtitulo}</span>
                            <span>•</span>
                            <span className="truncate">{move.detalle}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 pl-1">
                        <p className={`text-xs font-bold ${
                          move.badgeColor === 'success'
                            ? 'text-success'
                            : move.badgeColor === 'danger'
                            ? 'text-danger'
                            : 'text-primary-dark'
                        }`}>
                          {move.cantidad}
                        </p>
                        <p className="text-[8px] font-mono text-txt-secondary mt-0.5">
                          {formatMovementTime(move.fecha)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-50 mt-4 flex items-center justify-between text-xs font-medium">
            <span className="text-txt-secondary">Vistas rápidas:</span>
            <div className="flex gap-2">
              {verCot && (
                <button type="button" onClick={() => onNavigate('cotizaciones')} className="text-primary-dark hover:underline">
                  Cotizaciones
                </button>
              )}
              {verCot && verFac && <span className="text-gray-300">|</span>}
              {verFac && (
                <button type="button" onClick={() => onNavigate('facturas')} className="text-primary-dark hover:underline">
                  Facturas
                </button>
              )}
            </div>
          </div>
        </div>}

      </div>
      )}

      {/* 3. Inventario (secundario): stock físico — visible solo si el usuario
          tiene al menos un permiso de inventario, cobros o cotizaciones. */}
      {(verProd || verEnt || verSal || verFac || verCot) && (
      <div className="space-y-6 pt-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-txt-secondary">
          <Package className="h-3.5 w-3.5" />
          <span>Inventario</span>
          <span className="text-gray-300">·</span>
          <span>Resumen secundario</span>
        </div>

        {nKpiInventario > 0 && (
          <div className={`grid gap-4 ${colsKpiInventario}`}>
            {verProd && (
              <TarjetaMetrica
                titulo="Productos Disponibles"
                valor={`${totalStock} und.`}
                iconName="Package"
                colorVariante="primary"
                subtexto={`${totalProductos} productos activos`}
                indicador={`${stockHealthPercent}% óptimo`}
                indicadorTipo={stockHealthPercent > 80 ? 'success' : stockHealthPercent > 50 ? 'warning' : 'danger'}
              />
            )}
            {verProd && (
              <TarjetaMetrica
                titulo="Stock Bajo"
                valor={`${bajoStockCount} prod.`}
                iconName="PackageMinus"
                colorVariante={bajoStockCount > 0 ? 'amber' : 'success'}
                subtexto="Requieren atención"
                indicador={bajoStockCount > 0 ? 'Reponer' : 'Al día'}
                indicadorTipo={bajoStockCount > 0 ? 'warning' : 'success'}
              />
            )}
            {verEnt && (
              <TarjetaMetrica
                titulo="Entradas de Hoy"
                valor={`${cantEntradasHoy} und.`}
                iconName="ArrowDownCircle"
                colorVariante="emerald"
                subtexto={`${entradasHoy.length} ingresos`}
                indicador="Hoy"
                indicadorTipo="info"
              />
            )}
            {verSal && (
              <TarjetaMetrica
                titulo="Salidas de Hoy"
                valor={`${cantSalidasHoy} und.`}
                iconName="ArrowUpCircle"
                colorVariante="secondary"
                subtexto={`${salidasHoy.length} despachos`}
                indicador="Hoy"
                indicadorTipo="neutral"
              />
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          {(verFac || verCot) && (
          <section className="overflow-hidden rounded-[2rem] border border-amber-200/80 bg-white/95 shadow-[0_10px_30px_rgba(114,64,128,0.05)]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber-100 bg-amber-50/70 px-5 py-4">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-txt-primary">
                  <Clock className="h-4.5 w-4.5 text-amber-600" />
                  Requiere atención
                </h3>
                <p className="mt-1 text-[11px] text-txt-secondary">Cobros y cotizaciones que todavía necesitan seguimiento</p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
                {(verFac ? facturasPorCobrar.length : 0) + (verCot ? cotizacionesPendientes.length : 0)} pendientes
              </span>
            </div>

            <div className={`grid grid-cols-1 divide-y divide-gray-100 ${verFac && verCot ? 'lg:grid-cols-2 lg:divide-x lg:divide-y-0' : ''}`}>
              {verFac && <div className="p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-txt-primary">Facturas por cobrar</h4>
                    <p className="mt-0.5 text-[11px] text-txt-secondary">Saldo total: {formatearMoneda(montoPorCobrar)}</p>
                  </div>
                  <span className="rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-800">{facturasPorCobrar.length}</span>
                </div>
                <div className="space-y-2">
                  {facturasPrioritarias.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/60 px-4 py-7 text-center text-xs font-medium text-emerald-700">No hay facturas pendientes de cobro.</div>
                  ) : facturasPrioritarias.map((factura) => {
                    const cliente = clientes.find((item) => item.id === factura.cliente_id);
                    return (
                      <button key={factura.id} type="button" onClick={() => onNavigate('facturas')} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-gray-50/80 p-3 text-left transition hover:border-amber-200 hover:bg-amber-50/50">
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-txt-primary">{factura.numero_factura}</span>
                          <span className="mt-0.5 block truncate text-[11px] text-txt-secondary">{cliente?.nombre || 'Cliente no disponible'} · {factura.fecha}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-xs font-extrabold text-amber-700">{formatearMoneda(factura.saldo_pendiente ?? factura.total)}</span>
                          <span className="text-[9px] font-semibold text-txt-secondary">Cobrar</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {facturasPorCobrar.length > 0 && (
                  <button type="button" onClick={() => onNavigate('facturas')} className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary-dark hover:underline">Ver todas las facturas <ArrowRight className="h-3.5 w-3.5" /></button>
                )}
              </div>}

              {verCot && <div className="p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-txt-primary">Cotizaciones pendientes</h4>
                    <p className="mt-0.5 text-[11px] text-txt-secondary">Monto total: {formatearMoneda(montoCotizacionesPendientes)}</p>
                  </div>
                  <span className="rounded-lg bg-primary/10 px-2 py-1 text-[11px] font-bold text-primary-dark">{cotizacionesPendientes.length}</span>
                </div>
                <div className="space-y-2">
                  {cotizacionesPrioritarias.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/60 px-4 py-7 text-center text-xs font-medium text-emerald-700">No hay cotizaciones pendientes de revisión.</div>
                  ) : cotizacionesPrioritarias.map((cotizacion) => {
                    const cliente = clientes.find((item) => item.id === cotizacion.cliente_id);
                    return (
                      <button key={cotizacion.id} type="button" onClick={() => onNavigate('cotizaciones')} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-gray-50/80 p-3 text-left transition hover:border-primary/20 hover:bg-primary/5">
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-txt-primary">{cotizacion.numero_cotizacion}</span>
                          <span className="mt-0.5 block truncate text-[11px] text-txt-secondary">{cliente?.nombre || 'Cliente no disponible'} · {cotizacion.fecha}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-xs font-extrabold text-primary-dark">{formatearMoneda(cotizacion.total)}</span>
                          <span className="text-[9px] font-semibold text-txt-secondary">Revisar</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {cotizacionesPendientes.length > 0 && (
                  <button type="button" onClick={() => onNavigate('cotizaciones')} className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary-dark hover:underline">Ver todas las cotizaciones <ArrowRight className="h-3.5 w-3.5" /></button>
                )}
              </div>}
            </div>
          </section>
          )}

          {verProd && <section className="flex flex-col overflow-hidden rounded-[2rem] border border-gray-200 bg-white/95 shadow-[0_10px_30px_rgba(114,64,128,0.05)]">
            <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-txt-primary"><PackageMinus className="h-4.5 w-4.5 text-primary" />Inventario crítico</h3>
                <p className="mt-1 text-[11px] text-txt-secondary">Agotados y productos por debajo del mínimo</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${bajoStockCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-700'}`}>{bajoStockCount}</span>
            </div>
            <div className="flex-1 space-y-2 p-5">
              {inventarioCritico.length === 0 ? (
                <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/60 px-4 text-center text-xs font-medium text-emerald-700">El inventario de esta sucursal está saludable.</div>
              ) : inventarioCritico.map((producto) => (
                <button key={producto.id} type="button" onClick={() => onNavigate('inventario')} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-gray-50/80 p-3 text-left transition hover:border-primary/20 hover:bg-primary/5">
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-bold text-txt-primary">{producto.nombre}</span>
                    <span className="mt-0.5 block text-[9px] font-mono text-txt-secondary">{producto.codigo} · Mínimo {producto.stock_minimo}</span>
                  </span>
                  <span className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-extrabold ${producto.cantidad_disponible === 0 ? 'bg-rose-100 text-danger' : 'bg-amber-100 text-amber-800'}`}>{producto.cantidad_disponible === 0 ? 'Agotado' : `${producto.cantidad_disponible} und.`}</span>
                </button>
              ))}
            </div>
            <div className="border-t border-gray-100 px-5 py-4"><button type="button" onClick={() => onNavigate('inventario')} className="inline-flex items-center gap-1 text-xs font-bold text-primary-dark hover:underline">Gestionar inventario <ArrowRight className="h-3.5 w-3.5" /></button></div>
          </section>}
        </div>

      </div>
      )}

      {gastoAbierto && <div className="fixed inset-0 z-[80] flex items-start sm:items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="gasto-title" onMouseDown={(event) => { if (event.target === event.currentTarget) cerrarGasto(); }}>
        <form ref={gastoDialogRef} onSubmit={guardarGasto} className="my-3 max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl sm:my-0 sm:max-h-[calc(100dvh-2rem)]">
          <div className="border-b border-gray-100 bg-gray-50 px-6 py-5"><h2 id="gasto-title" className="text-lg font-extrabold text-txt-primary">Registrar gasto operativo</h2><p className="mt-1 text-xs text-txt-secondary">Se descontará de la utilidad y del flujo de caja del período seleccionado.</p></div>
          <div className="space-y-4 px-6 py-5">
            {gastoError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">{gastoError}</div>}
            <div className="grid grid-cols-2 gap-3"><label className="space-y-1.5"><span className="block text-xs font-bold text-txt-primary">Fecha</span><input type="date" required value={gastoFecha} onChange={(event) => setGastoFecha(event.target.value)} className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-primary" /></label><label className="space-y-1.5"><span className="block text-xs font-bold text-txt-primary">Categoría</span><select value={gastoCategoria} onChange={(event) => setGastoCategoria(event.target.value as CategoriaGasto)} className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-primary">{CATEGORIAS_GASTO.map((categoria) => <option key={categoria}>{categoria}</option>)}</select></label></div>
            <label className="space-y-1.5"><span className="block text-xs font-bold text-txt-primary">Concepto</span><input autoFocus required minLength={3} maxLength={160} value={gastoConcepto} onChange={(event) => setGastoConcepto(event.target.value)} placeholder="Ej. Alquiler del local" className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-primary" /></label>
            <div className="grid grid-cols-2 gap-3"><label className="space-y-1.5"><span className="block text-xs font-bold text-txt-primary">Monto</span><input type="number" required min="0.01" step="0.01" value={gastoMonto} onChange={(event) => setGastoMonto(event.target.value)} placeholder="0.00" className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-primary" /></label><label className="space-y-1.5"><span className="block text-xs font-bold text-txt-primary">Método de pago</span><select value={gastoMetodo} onChange={(event) => setGastoMetodo(event.target.value as MetodoPagoGasto)} className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-primary">{METODOS_GASTO.map((metodo) => <option key={metodo}>{metodo}</option>)}</select></label></div>
            <label className="space-y-1.5"><span className="block text-xs font-bold text-txt-primary">Observaciones (opcional)</span><textarea maxLength={1000} rows={3} value={gastoObservaciones} onChange={(event) => setGastoObservaciones(event.target.value)} className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4"><button type="button" disabled={gastoBusy} onClick={cerrarGasto} className="h-10 rounded-xl border border-gray-200 bg-white text-sm font-bold text-txt-secondary">Cancelar</button><button disabled={gastoBusy} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white disabled:opacity-50">{gastoBusy && <LoaderCircle className="h-4 w-4 animate-spin" />}Guardar gasto</button></div>
        </form>
      </div>}
      {confirmDialog}
    </div>
  );
}
