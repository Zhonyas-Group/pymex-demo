/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo } from 'react';
import { BarChart3, Download, Filter, Calendar, FileSpreadsheet, ClipboardList, Package, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { Producto, Entrada, Salida, Cotizacion, Cliente } from '../types';
import { formatearMoneda, SIMBOLO_MONEDA } from '../utils/moneda';
import { costoActualPorFlor } from '../utils/margen';
import { StorageManager } from '../data';
import SearchSelect from '../components/SearchSelect';
import BadgeEstado from '../components/BadgeEstado';
import { fechaLocalISO } from '../utils/fecha';

interface ReportesViewProps {
  id?: string;
  productos: Producto[];
  entradas: Entrada[];
  salidas: Salida[];
  cotizaciones: Cotizacion[];
  clientes: Cliente[];
  puede: (permiso: string) => boolean;
}

type ReportType = 'inventario' | 'entradas' | 'salidas' | 'cotizaciones';

// Formatea una fecha como YYYY-MM-DD en hora LOCAL (no se usa toISOString para
// no correr el día por la zona horaria).
const aISO = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Primer y último día del mes en curso, calculados al abrir la vista.
const inicioMesActual = (): string => {
  const hoy = new Date();
  return aISO(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
};
const finMesActual = (): string => {
  const hoy = new Date();
  return aISO(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0));
};

export default function ReportesView({
  id,
  productos: productosIniciales,
  entradas: entradasIniciales,
  salidas: salidasIniciales,
  cotizaciones: cotizacionesIniciales,
  clientes: clientesIniciales,
  puede
}: ReportesViewProps) {
  const [datos, setDatos] = useState({
    productos: productosIniciales,
    entradas: entradasIniciales,
    salidas: salidasIniciales,
    cotizaciones: cotizacionesIniciales,
    clientes: clientesIniciales,
  });
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const { productos, entradas, salidas, cotizaciones, clientes } = datos;

  useEffect(() => {
    let activo = true;
    StorageManager.getDatosReportes()
      .then((resultado) => {
        if (activo) setDatos(resultado);
      })
      .catch(() => {
        if (activo) setErrorCarga('No se pudieron cargar los datos del reporte.');
      });
    return () => { activo = false; };
  }, []);
  const tabsDisponibles = useMemo<ReportType[]>(() => {
    const tabs: ReportType[] = [];
    if (puede('productos.ver')) tabs.push('inventario');
    if (puede('entradas.ver')) tabs.push('entradas');
    if (puede('salidas.ver')) tabs.push('salidas');
    if (puede('cotizaciones.ver')) tabs.push('cotizaciones');
    return tabs;
  }, [puede]);
  const [selectedReport, setSelectedReport] = useState<ReportType>(() => {
    if (puede('productos.ver')) return 'inventario';
    if (puede('entradas.ver')) return 'entradas';
    if (puede('salidas.ver')) return 'salidas';
    return 'cotizaciones';
  });

  // Filter states. El rango de fechas arranca en el MES ACTUAL (no en una fecha
  // fija), para que las entradas/salidas/cotizaciones de hoy aparezcan sin tener
  // que ajustar el filtro a mano. Se calcula una sola vez al montar la vista.
  const [fechaInicio, setFechaInicio] = useState(inicioMesActual);
  const [fechaFin, setFechaFin] = useState(finMesActual);

  // Specific filters
  const [filterEstadoProducto, setFilterEstadoProducto] = useState('all');
  const [filterStockBajo, setFilterStockBajo] = useState<'all' | 'bajo'>('all');

  const [filterProducto, setFilterProducto] = useState('all');

  const [filterMotivoSalida, setFilterMotivoSalida] = useState('all');

  const [filterCliente, setFilterCliente] = useState('all');
  const [filterEstadoCotizacion, setFilterEstadoCotizacion] = useState('all');

  // "Ficha Inventario" y los filtros por producto de Entradas/Salidas son sobre
  // stock físico — un Servicio nunca tiene stock ni movimientos (ver
  // supabase/tipos_producto.sql), así que no aplica aquí.
  const productosFisicos = useMemo(() => productos.filter(p => p.tipo === 'Producto'), [productos]);

  // 1. Filtered Inventory Report
  const filteredInventoryData = useMemo(() => {
    return productosFisicos.filter(p => {
      const matchEstado = filterEstadoProducto === 'all' ? true : p.estado === filterEstadoProducto;
      const matchBajo = filterStockBajo === 'all' ? true : p.cantidad_disponible <= p.stock_minimo;
      return matchEstado && matchBajo;
    });
  }, [productosFisicos, filterEstadoProducto, filterStockBajo]);

  // 2. Filtered Inbound Entries Report
  const filteredEntriesData = useMemo(() => {
    return entradas.filter(e => {
      const matchFecha = (!fechaInicio || e.fecha >= fechaInicio) && (!fechaFin || e.fecha <= fechaFin);
      const matchProducto = filterProducto === 'all' ? true : e.producto_id === Number(filterProducto);
      return matchFecha && matchProducto;
    });
  }, [entradas, fechaInicio, fechaFin, filterProducto]);

  // 3. Filtered Outbound Exits Report
  const filteredExitsData = useMemo(() => {
    return salidas.filter(s => {
      const matchFecha = (!fechaInicio || s.fecha >= fechaInicio) && (!fechaFin || s.fecha <= fechaFin);
      const matchMotivo = filterMotivoSalida === 'all' ? true : s.motivo === filterMotivoSalida;
      const matchProducto = filterProducto === 'all' ? true : s.producto_id === Number(filterProducto);
      return matchFecha && matchMotivo && matchProducto;
    });
  }, [salidas, fechaInicio, fechaFin, filterMotivoSalida, filterProducto]);

  // 4. Filtered Quotations Report
  const filteredQuotesData = useMemo(() => {
    return cotizaciones.filter(c => {
      const matchFecha = (!fechaInicio || c.fecha >= fechaInicio) && (!fechaFin || c.fecha <= fechaFin);
      const matchClient = filterCliente === 'all' ? true : c.cliente_id === Number(filterCliente);
      const matchEstado = filterEstadoCotizacion === 'all' ? true : c.estado === filterEstadoCotizacion;
      return matchFecha && matchClient && matchEstado;
    });
  }, [cotizaciones, fechaInicio, fechaFin, filterCliente, filterEstadoCotizacion]);

  // Costo de la última compra por producto (para la ganancia estimada de ventas).
  const costoPorProducto = useMemo(() => costoActualPorFlor(entradas), [entradas]);

  // Summary Metrics calculations based on filtered records
  const reportTotals = useMemo(() => {
    switch (selectedReport) {
      case 'inventario':
        const units = filteredInventoryData.reduce((acc, p) => acc + p.cantidad_disponible, 0);
        const value = filteredInventoryData.reduce((acc, p) => acc + (p.cantidad_disponible * p.precio_venta), 0);
        return { label1: 'Productos', val1: filteredInventoryData.length, label2: 'Unidades Totales', val2: units, label3: 'Valor Inventario (Venta)', val3: formatearMoneda(value) };
      case 'entradas':
        const entQty = filteredEntriesData.reduce((acc, e) => acc + e.cantidad, 0);
        const entCost = filteredEntriesData.reduce((acc, e) => acc + (e.cantidad * e.precio_compra_historico), 0);
        return { label1: 'Entradas Registradas', val1: filteredEntriesData.length, label2: 'Unidades Compradas', val2: entQty, label3: 'Inversión Logística Total', val3: formatearMoneda(entCost) };
      case 'salidas':
        const salQty = filteredExitsData.reduce((acc, s) => acc + s.cantidad, 0);
        // Ganancia estimada de las salidas por VENTA del período: por cada unidad
        // vendida, precio de venta actual − costo de la última compra. Es una
        // estimación (asume venta al precio de catálogo; ignora descuentos).
        const gananciaVentas = filteredExitsData
          .filter(s => s.motivo === 'Venta')
          .reduce((acc, s) => {
            const p = productos.find(pr => pr.id === s.producto_id);
            if (!p) return acc;
            const costo = costoPorProducto.get(s.producto_id) ?? 0;
            return acc + s.cantidad * (p.precio_venta - costo);
          }, 0);
        return { label1: 'Retiros Totales', val1: filteredExitsData.length, label2: 'Unidades Retiradas', val2: salQty, label3: 'Ganancia estimada (ventas)', val3: formatearMoneda(gananciaVentas) };
      case 'cotizaciones':
        const count = filteredQuotesData.length;
        const sum = filteredQuotesData.reduce((acc, c) => acc + c.total, 0);
        const approvedSum = filteredQuotesData.filter(c => c.estado === 'Aprobada').reduce((acc, c) => acc + c.total, 0);
        return { label1: 'Cotizaciones emitidas', val1: count, label2: 'Total cotizado', val2: formatearMoneda(sum), label3: 'Total aprobado', val3: formatearMoneda(approvedSum) };
    }
  }, [selectedReport, filteredInventoryData, filteredEntriesData, filteredExitsData, filteredQuotesData, productos, costoPorProducto]);

  // EXPORT TO CSV HANDLER
  const handleExportCSV = () => {
    let headers: string[] = [];
    let csvRows: string[][] = [];
    let fileName = `Reporte_${selectedReport}_Export`;

    if (selectedReport === 'inventario') {
      // Los importes van como número puro (sin símbolo) para que la hoja de cálculo
      // pueda operar con ellos; la moneda se indica en el encabezado.
      headers = ['Codigo', 'Nombre', 'Categoria', `Precio Venta (${SIMBOLO_MONEDA})`, 'Stock Disponible', 'Stock Minimo', 'Estado', `Valor Inventario Total (${SIMBOLO_MONEDA})`];
      csvRows = filteredInventoryData.map(p => {
        const totalVal = p.cantidad_disponible * p.precio_venta;
        return [
          p.codigo,
          p.nombre,
          p.categoria || '',
          p.precio_venta.toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          String(p.cantidad_disponible),
          String(p.stock_minimo),
          p.estado,
          totalVal.toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        ];
      });
    } else if (selectedReport === 'entradas') {
      headers = ['Numero Entrada', 'Fecha', 'Producto Codigo', 'Producto Nombre', 'Cantidad', `Costo Unitario (${SIMBOLO_MONEDA})`, `Costo Total (${SIMBOLO_MONEDA})`];
      csvRows = filteredEntriesData.map(e => {
        const p = productos.find(pr => pr.id === e.producto_id);
        return [
          e.numero_entrada,
          e.fecha,
          p ? p.codigo : '',
          p ? p.nombre : '',
          String(e.cantidad),
          e.precio_compra_historico.toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          (e.cantidad * e.precio_compra_historico).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        ];
      });
    } else if (selectedReport === 'salidas') {
      headers = ['Numero Salida', 'Fecha', 'Producto Codigo', 'Producto Nombre', 'Cantidad', 'Motivo', 'Observaciones'];
      csvRows = filteredExitsData.map(s => {
        const p = productos.find(pr => pr.id === s.producto_id);
        return [
          s.numero_salida,
          s.fecha,
          p ? p.codigo : '',
          p ? p.nombre : '',
          String(s.cantidad),
          s.motivo,
          s.observaciones || ''
        ];
      });
    } else if (selectedReport === 'cotizaciones') {
      headers = ['Numero Cotizacion', 'Fecha', 'Cliente Nombre', `Subtotal (${SIMBOLO_MONEDA})`, `Total (${SIMBOLO_MONEDA})`, 'Estado', 'Observaciones'];
      csvRows = filteredQuotesData.map(c => {
        const cli = clientes.find(cl => cl.id === c.cliente_id)?.nombre || '';
        return [
          c.numero_cotizacion,
          c.fecha,
          cli,
          c.subtotal.toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          c.total.toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          c.estado,
          c.observaciones || ''
        ];
      });
    }

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...csvRows.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    // Create browser trigger to download CSV
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${fileName}_${fechaLocalISO()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id={id || 'reportes-view'} className="space-y-6">
      {errorCarga && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800" role="alert">{errorCarga}</div>}
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Reportes</h1>
          <p className="text-xs text-txt-secondary">
            Consulta inventario, entradas, salidas y cotizaciones; filtra los resultados y expórtalos a CSV.
          </p>
        </div>
        {puede('reportes.exportar') && (
          <button
            type="button"
            onClick={handleExportCSV}
            className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-colors shrink-0"
          >
            <Download className="w-4 h-4" /> Exportar CSV
          </button>
        )}
      </div>

      {/* Report Switcher Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {tabsDisponibles.includes('inventario') && (
          <button type="button" onClick={() => setSelectedReport('inventario')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs font-bold transition-all ${selectedReport === 'inventario' ? 'bg-primary border-primary text-white shadow-sm' : 'bg-white border-gray-100 text-txt-secondary hover:bg-gray-50'}`}>
            <Package className="w-4.5 h-4.5" />Inventario
          </button>
        )}
        {tabsDisponibles.includes('entradas') && (
          <button type="button" onClick={() => setSelectedReport('entradas')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs font-bold transition-all ${selectedReport === 'entradas' ? 'bg-primary border-primary text-white shadow-sm' : 'bg-white border-gray-100 text-txt-secondary hover:bg-gray-50'}`}>
            <ArrowDownCircle className="w-4.5 h-4.5" />Entradas
          </button>
        )}
        {tabsDisponibles.includes('salidas') && (
          <button type="button" onClick={() => setSelectedReport('salidas')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs font-bold transition-all ${selectedReport === 'salidas' ? 'bg-primary border-primary text-white shadow-sm' : 'bg-white border-gray-100 text-txt-secondary hover:bg-gray-50'}`}>
            <ArrowUpCircle className="w-4.5 h-4.5" />Salidas
          </button>
        )}
        {tabsDisponibles.includes('cotizaciones') && (
          <button type="button" onClick={() => setSelectedReport('cotizaciones')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs font-bold transition-all ${selectedReport === 'cotizaciones' ? 'bg-primary border-primary text-white shadow-sm' : 'bg-white border-gray-100 text-txt-secondary hover:bg-gray-50'}`}>
            <FileSpreadsheet className="w-4.5 h-4.5" />Cotizaciones
          </button>
        )}
      </div>

      {/* Dynamic Filters Console based on selected Report */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-5">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <Filter className="w-4 h-4 text-primary" />
          <h3 className="font-bold text-sm text-txt-primary">Filtros del reporte</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Universal chronological filters for entries, exits, cotizaciones */}
          {selectedReport !== 'inventario' && (
            <>
              <div className="space-y-1">
                <label htmlFor="reporte-fecha-inicio" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Fecha inicial</label>
                <input
                  id="reporte-fecha-inicio"
                  type="date"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-mono text-txt-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="reporte-fecha-fin" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Fecha final</label>
                <input
                  id="reporte-fecha-fin"
                  type="date"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-mono text-txt-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                />
              </div>
            </>
          )}

          {/* 1. Inventory Report Filters */}
          {selectedReport === 'inventario' && (
            <>
              <div className="space-y-1">
                <label htmlFor="reporte-estado-producto" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Estado del producto</label>
                <select
                  id="reporte-estado-producto"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-txt-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  value={filterEstadoProducto}
                  onChange={(e) => setFilterEstadoProducto(e.target.value)}
                >
                  <option value="all">Todos</option>
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="reporte-stock" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Nivel de stock</label>
                <select
                  id="reporte-stock"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-txt-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  value={filterStockBajo}
                  onChange={(e) => setFilterStockBajo(e.target.value as 'all' | 'bajo')}
                >
                  <option value="all">Todos los niveles</option>
                  <option value="bajo">Solo stock bajo</option>
                </select>
              </div>
            </>
          )}

          {/* 2. Inbound Entries Report Filters */}
          {selectedReport === 'entradas' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Producto</label>
                <SearchSelect
                  ariaLabel="Producto de las entradas"
                  value={filterProducto === 'all' ? '' : filterProducto}
                  onChange={(value) => setFilterProducto(value || 'all')}
                  emptyLabel="Todos los productos"
                  placeholder="Buscar producto…"
                  options={productosFisicos.map(p => ({
                    value: String(p.id),
                    label: `${p.codigo} · ${p.nombre}`,
                    description: p.categoria || 'Sin categoría',
                    searchText: `${p.codigo} ${p.nombre} ${p.categoria}`,
                  }))}
                />
              </div>
            </>
          )}

          {/* 3. Outbounds Report Filters */}
          {selectedReport === 'salidas' && (
            <>
              <div className="space-y-1">
                <label htmlFor="reporte-motivo-salida" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Motivo de salida</label>
                <select
                  id="reporte-motivo-salida"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-txt-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  value={filterMotivoSalida}
                  onChange={(e) => setFilterMotivoSalida(e.target.value)}
                >
                  <option value="all">Todos los motivos</option>
                  <option value="Venta">Venta</option>
                  <option value="Merma">Merma</option>
                  <option value="Daño">Daño</option>
                  <option value="Uso interno">Uso interno</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Producto</label>
                <SearchSelect
                  ariaLabel="Producto de las salidas"
                  value={filterProducto === 'all' ? '' : filterProducto}
                  onChange={(value) => setFilterProducto(value || 'all')}
                  emptyLabel="Todos los productos"
                  placeholder="Buscar producto…"
                  options={productosFisicos.map(p => ({
                    value: String(p.id),
                    label: `${p.codigo} · ${p.nombre}`,
                    description: p.categoria || 'Sin categoría',
                    searchText: `${p.codigo} ${p.nombre} ${p.categoria}`,
                  }))}
                />
              </div>
            </>
          )}

          {/* 4. Quotations Report Filters */}
          {selectedReport === 'cotizaciones' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Cliente Solicitante</label>
                <SearchSelect
                  ariaLabel="Cliente de las cotizaciones"
                  value={filterCliente === 'all' ? '' : filterCliente}
                  onChange={(value) => setFilterCliente(value || 'all')}
                  emptyLabel="Todos los clientes"
                  placeholder="Buscar cliente…"
                  options={clientes.map(c => ({
                    value: String(c.id),
                    label: c.nombre,
                    description: c.telefono || c.correo || 'Sin datos de contacto',
                    searchText: `${c.nombre} ${c.telefono} ${c.correo}`,
                  }))}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="reporte-estado-cotizacion" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Estado de la cotización</label>
                <select
                  id="reporte-estado-cotizacion"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-txt-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  value={filterEstadoCotizacion}
                  onChange={(e) => setFilterEstadoCotizacion(e.target.value)}
                >
                  <option value="all">Todos</option>
                  <option value="Pendiente">Pendiente</option>
                  <option value="Aprobada">Aprobada</option>
                  <option value="Rechazada">Rechazada</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Financial and Operational Consolidated Totals Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-primary-dark text-white rounded-xl p-5 shadow-inner">
        <div>
          <p className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">{reportTotals.label1}</p>
          <p className="text-2xl font-bold tracking-tight mt-1">{reportTotals.val1}</p>
        </div>
        <div className="border-t sm:border-t-0 sm:border-l border-white/10 pt-3 sm:pt-0 sm:pl-5">
          <p className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">{reportTotals.label2}</p>
          <p className="text-2xl font-bold tracking-tight mt-1">{reportTotals.val2}</p>
        </div>
        <div className="border-t sm:border-t-0 sm:border-l border-white/10 pt-3 sm:pt-0 sm:pl-5">
          <p className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">{reportTotals.label3}</p>
          <p className="text-2xl font-bold tracking-tight mt-1 text-secondary break-words">{reportTotals.val3}</p>
          {selectedReport === 'salidas' && (
            <p className="text-[9px] text-white/50 mt-1 leading-tight">
              Estimada: precio de venta actual menos el costo de la última compra.
            </p>
          )}
        </div>
      </div>

      {/* Selected Report Interactive Grid table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="font-semibold text-txt-primary text-xs uppercase tracking-wider flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-primary" />
            Resultados filtrados
          </div>
          <span className="text-xs font-semibold text-txt-secondary bg-gray-100 px-2.5 py-1 rounded-full tabular-nums">
            {(selectedReport === 'inventario' ? filteredInventoryData :
              selectedReport === 'entradas' ? filteredEntriesData :
              selectedReport === 'salidas' ? filteredExitsData :
              filteredQuotesData).length} registros
          </span>
        </div>
        <div className="overflow-x-auto">
          {selectedReport === 'inventario' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 font-semibold text-txt-secondary uppercase tracking-wider">
                  <th className="px-6 py-3">Código</th>
                  <th className="px-6 py-3">Nombre Producto</th>
                  <th className="px-6 py-3">Categoría</th>
                  <th className="px-6 py-3 text-right">Disponible</th>
                  <th className="px-6 py-3 text-right">P. Venta</th>
                  <th className="px-6 py-3 text-right">Valor Estimado</th>
                  <th className="px-6 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-txt-primary">
                {filteredInventoryData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center px-6 py-10 text-txt-secondary text-sm">No se encontraron productos con estos filtros.</td>
                  </tr>
                ) : (
                  filteredInventoryData.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-3 font-mono font-bold text-primary">{p.codigo}</td>
                      <td className="px-6 py-3 font-semibold">{p.nombre}</td>
                      <td className="px-6 py-3 text-txt-secondary">{p.categoria || 'Sin categoría'}</td>
                      <td className="px-6 py-3 text-right font-mono">{p.cantidad_disponible} und.</td>
                      <td className="px-6 py-3 text-right font-mono">{formatearMoneda(p.precio_venta)}</td>
                      <td className="px-6 py-3 text-right font-mono font-bold text-primary">
                        {formatearMoneda(p.cantidad_disponible * p.precio_venta)}
                      </td>
                      <td className="px-6 py-3">
                        <BadgeEstado estadoValor={p.estado} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {selectedReport === 'entradas' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 font-semibold text-txt-secondary uppercase tracking-wider">
                  <th className="px-6 py-3">Número Entrada</th>
                  <th className="px-6 py-3">Fecha Recepción</th>
                  <th className="px-6 py-3">Producto</th>
                  <th className="px-6 py-3 text-right">Cantidad</th>
                  <th className="px-6 py-3 text-right">Costo Unitario</th>
                  <th className="px-6 py-3 text-right">Costo Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-txt-primary">
                {filteredEntriesData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center px-6 py-10 text-txt-secondary text-sm">No se registran entradas de abastecimiento en este rango.</td>
                  </tr>
                ) : (
                  filteredEntriesData.map(e => {
                    const p = productos.find(pr => pr.id === e.producto_id);
                    return (
                      <tr key={e.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-3 font-mono font-bold text-primary">{e.numero_entrada}</td>
                        <td className="px-6 py-3 font-mono text-txt-secondary">{e.fecha}</td>
                        <td className="px-6 py-3 font-semibold">{p ? p.nombre : 'Eliminado'}</td>
                        <td className="px-6 py-3 text-right font-mono text-success">+{e.cantidad}</td>
                        <td className="px-6 py-3 text-right font-mono">{formatearMoneda(e.precio_compra_historico)}</td>
                        <td className="px-6 py-3 text-right font-mono font-bold">
                          {formatearMoneda(e.cantidad * e.precio_compra_historico)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {selectedReport === 'salidas' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 font-semibold text-txt-secondary uppercase tracking-wider">
                  <th className="px-6 py-3">Número Salida</th>
                  <th className="px-6 py-3">Fecha Movimiento</th>
                  <th className="px-6 py-3">Producto</th>
                  <th className="px-6 py-3 text-right">Cantidad</th>
                  <th className="px-6 py-3">Motivo Retiro</th>
                  <th className="px-6 py-3">Observaciones / Incidencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-txt-primary">
                {filteredExitsData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center px-6 py-10 text-txt-secondary text-sm">No se registran retiros o mermas físicas en este rango.</td>
                  </tr>
                ) : (
                  filteredExitsData.map(s => {
                    const p = productos.find(pr => pr.id === s.producto_id);
                    return (
                      <tr key={s.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-3 font-mono font-bold text-orange-600">{s.numero_salida}</td>
                        <td className="px-6 py-3 font-mono text-txt-secondary">{s.fecha}</td>
                        <td className="px-6 py-3 font-semibold">{p ? p.nombre : 'Eliminado'}</td>
                        <td className="px-6 py-3 text-right font-mono text-danger">-{s.cantidad}</td>
                        <td className="px-6 py-3">
                          <BadgeEstado estadoValor={s.motivo} />
                        </td>
                        <td className="px-6 py-3 text-txt-secondary font-sans font-normal truncate max-w-xs">{s.observaciones || 'N/A'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {selectedReport === 'cotizaciones' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 font-semibold text-txt-secondary uppercase tracking-wider">
                  <th className="px-6 py-3">Número de cotización</th>
                  <th className="px-6 py-3">Fecha Registro</th>
                  <th className="px-6 py-3">Cliente Solicitante</th>
                  <th className="px-6 py-3 text-right">Subtotal</th>
                  <th className="px-6 py-3 text-right">Total Propuesta</th>
                  <th className="px-6 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-txt-primary">
                {filteredQuotesData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center px-6 py-10 text-txt-secondary text-sm">No se registran ofertas comerciales emitidas en este rango.</td>
                  </tr>
                ) : (
                  filteredQuotesData.map(c => {
                    const cli = clientes.find(cl => cl.id === c.cliente_id)?.nombre || 'Desconocido';
                    return (
                      <tr key={c.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-3 font-mono font-bold text-primary">{c.numero_cotizacion}</td>
                        <td className="px-6 py-3 font-mono text-txt-secondary">{c.fecha}</td>
                        <td className="px-6 py-3 font-semibold">{cli}</td>
                        <td className="px-6 py-3 text-right font-mono">{formatearMoneda(c.subtotal)}</td>
                        <td className="px-6 py-3 text-right font-mono font-bold text-primary">{formatearMoneda(c.total)}</td>
                        <td className="px-6 py-3">
                          <BadgeEstado estadoValor={c.estado} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
