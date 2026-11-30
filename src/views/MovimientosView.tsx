import React, { useState } from 'react';
import { Plus, ArrowDownCircle, ArrowUpCircle, AlertTriangle, Package, Calendar, ShieldAlert, Info } from 'lucide-react';
import { Entrada, Salida, Producto, MotivoSalida } from '../types';
import { StorageManager } from '../data';
import DataTable, { ColumnDef } from '../components/DataTable';
import BadgeEstado from '../components/BadgeEstado';
import SearchSelect from '../components/SearchSelect';
import { fechaLocalISO } from '../utils/fecha';
import { useModalDialog } from '../hooks/useModalDialog';

interface MovimientosViewProps {
  id?: string;
  rutaActual: string;
  entradas: Entrada[];
  salidas: Salida[];
  productos: Producto[];
  onRefreshData: () => void;
  onNavigate: (tab: string) => void;
  puede: (permiso: string) => boolean;
}

const MOTIVOS_OUTBOUND: MotivoSalida[] = ['Venta', 'Merma', 'Daño', 'Uso interno', 'Otro'];

export default function MovimientosView({
  id,
  rutaActual,
  entradas,
  salidas,
  productos,
  onRefreshData,
  onNavigate,
  puede
}: MovimientosViewProps) {
  const activeTab = rutaActual === 'entradas' || rutaActual === 'salidas' ? rutaActual : 'entradas';

  // Un Servicio nunca tiene stock que mover — no debe poder elegirse aquí (ver
  // supabase/tipos_producto.sql). Los `.find()` que muestran movimientos YA
  // registrados siguen usando `productos` completo (no hace falta filtrar ahí:
  // un servicio nunca generó una entrada/salida en primer lugar).
  const productosFisicos = productos.filter(p => p.tipo === 'Producto');

  const [isEntradaModalOpen, setIsEntradaModalOpen] = useState(false);
  const [isSalidaModalOpen, setIsSalidaModalOpen] = useState(false);

  // El número de entrada se genera automáticamente en PostgreSQL.
  // al insertar y el administrador no lo escribe ni lo ve al registrarla.
  const [formFechaEntrada, setFormFechaEntrada] = useState('');
  const [formProductoIdEntrada, setFormProductoIdEntrada] = useState('');
  const [formCantidadEntrada, setFormCantidadEntrada] = useState('');
  // Texto para permitir el campo vacío (así arranca sin un "0" que se pueda
  // guardar por descuido). Se convierte a número al validar y al guardar.
  const [formPrecioCompra, setFormPrecioCompra] = useState('');
  const [formObservacionesEntrada, setFormObservacionesEntrada] = useState('');

  // Form States - Salida. Mismo criterio que las entradas con el número.
  const [formFechaSalida, setFormFechaSalida] = useState('');
  const [formProductoIdSalida, setFormProductoIdSalida] = useState('');
  const [formCantidadSalida, setFormCantidadSalida] = useState('');
  const [formMotivo, setFormMotivo] = useState<MotivoSalida>('Venta');
  const [formObservacionesSalida, setFormObservacionesSalida] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const closeEntrada = () => { if (!saving) setIsEntradaModalOpen(false); };
  const closeSalida = () => { if (!saving) setIsSalidaModalOpen(false); };
  const { dialogRef: entradaDialogRef } = useModalDialog(closeEntrada, isEntradaModalOpen, !saving);
  const { dialogRef: salidaDialogRef } = useModalDialog(closeSalida, isSalidaModalOpen, !saving);

  // Modal Handlers
  const handleOpenCreateEntrada = () => {
    setFormFechaEntrada(fechaLocalISO());
    setFormProductoIdEntrada(productosFisicos.length > 0 ? String(productosFisicos[0].id) : '');
    setFormCantidadEntrada('');
    // El costo se escribe en cada compra: los productos ya no guardan un precio de referencia.
    setFormPrecioCompra('');
    setFormObservacionesEntrada('');
    setFormError(null);
    setIsEntradaModalOpen(true);
  };

  const handleOpenCreateSalida = () => {
    const primerProductoDisponible = productosFisicos.find((producto) => (producto.stock_disponible ?? producto.cantidad_disponible) > 0);
    setFormFechaSalida(fechaLocalISO());
    setFormProductoIdSalida(primerProductoDisponible ? String(primerProductoDisponible.id) : '');
    setFormCantidadSalida('');
    setFormMotivo('Venta');
    setFormObservacionesSalida('');
    setFormError(null);
    setIsSalidaModalOpen(true);
  };

  const handleProductoEntradaChange = (productoIdStr: string) => {
    setFormProductoIdEntrada(productoIdStr);
  };

  const handleSaveEntrada = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formFechaEntrada || !formProductoIdEntrada) {
      setFormError('Por favor complete todos los campos obligatorios (*).');
      return;
    }
    const cantidadEntrada = Number(formCantidadEntrada);
    if (!Number.isSafeInteger(cantidadEntrada) || cantidadEntrada <= 0 || cantidadEntrada > 1_000_000) {
      setFormError('La cantidad a ingresar de productos debe ser un número entero mayor que cero.');
      return;
    }
    if (!(Number(formPrecioCompra) > 0)) {
      setFormError('El costo unitario es obligatorio y debe ser mayor que cero.');
      return;
    }
    setSaving(true);
    const { error } = await StorageManager.saveEntrada({
      fecha: formFechaEntrada,
      producto_id: Number(formProductoIdEntrada),
      cantidad: cantidadEntrada,
      precio_compra_historico: Number(formPrecioCompra),
      observaciones: formObservacionesEntrada.trim() || undefined
    });
    setSaving(false);

    if (error) {
      setFormError(error);
      return;
    }

    setIsEntradaModalOpen(false);
    onRefreshData();
  };

  const handleSaveSalida = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formFechaSalida || !formProductoIdSalida || !formMotivo) {
      setFormError('Por favor complete todos los campos obligatorios (*).');
      return;
    }
    const cantidadSalida = Number(formCantidadSalida);
    if (!Number.isSafeInteger(cantidadSalida) || cantidadSalida <= 0 || cantidadSalida > 1_000_000) {
      setFormError('La cantidad a retirar de productos debe ser un número entero mayor que cero.');
      return;
    }
    const selectedProducto = productos.find(p => p.id === Number(formProductoIdSalida));
    if (!selectedProducto) {
      setFormError('El producto seleccionado no existe.');
      return;
    }
    const disponible = selectedProducto.stock_disponible ?? selectedProducto.cantidad_disponible;
    if (disponible < cantidadSalida) {
      setFormError(`Stock insuficiente. “${selectedProducto.nombre}” tiene ${disponible} unidades disponibles y solicitaste ${cantidadSalida}.`);
      return;
    }

    setSaving(true);
    const { error } = await StorageManager.saveSalida({
      fecha: formFechaSalida,
      producto_id: Number(formProductoIdSalida),
      cantidad: cantidadSalida,
      motivo: formMotivo,
      observaciones: formObservacionesSalida.trim() || undefined
    });
    setSaving(false);

    if (error) {
      setFormError(error);
      return;
    }

    setIsSalidaModalOpen(false);
    onRefreshData();
  };

  // Columns definition for Entradas
  const entradasColumns: ColumnDef<Entrada>[] = [
    {
      key: 'fecha',
      label: 'Fecha',
      render: (row) => (
        <span className="text-xs text-txt-secondary font-mono flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {row.fecha}
        </span>
      ),
      sortable: true
    },
    {
      key: 'producto_id',
      label: 'Producto',
      sortValue: row => productos.find(producto => producto.id === row.producto_id)?.nombre ?? '',
      render: (row) => {
        const p = productos.find(pr => pr.id === row.producto_id);
        return (
          <div className="flex items-center gap-2">
            <div className="p-1 bg-primary/5 rounded text-primary">
              <Package className="w-4 h-4" />
            </div>
            <p className="font-semibold text-txt-primary text-xs">{p ? p.nombre : 'Producto desconocido'}</p>
          </div>
        );
      },
      sortable: true
    },
    {
      key: 'cantidad',
      label: 'Cantidad',
      render: (row) => <span className="font-mono text-xs font-bold text-success">+{row.cantidad} und.</span>,
      sortable: true
    },
    {
      // `key` identifica la columna ante React: debe ser único dentro de la tabla.
      key: 'origen',
      label: 'Origen',
      render: () => <BadgeEstado estadoValor="Ingreso" />,
      sortable: false
    },
    {
      key: 'observaciones',
      label: 'Observaciones',
      render: (row) => <span className="text-xs text-txt-secondary max-w-[150px] block truncate" title={row.observaciones}>{row.observaciones || 'Sin anotaciones.'}</span>,
      sortable: false
    }
  ];

  // Columns definition for Salidas
  const salidasColumns: ColumnDef<Salida>[] = [
    {
      key: 'fecha',
      label: 'Fecha',
      render: (row) => (
        <span className="text-xs text-txt-secondary font-mono flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {row.fecha}
        </span>
      ),
      sortable: true
    },
    {
      key: 'producto_id',
      label: 'Producto',
      sortValue: row => productos.find(producto => producto.id === row.producto_id)?.nombre ?? '',
      render: (row) => {
        const p = productos.find(pr => pr.id === row.producto_id);
        return (
          <div className="flex items-center gap-2">
            <div className="p-1 bg-rose-50 rounded text-rose-600">
              <Package className="w-4 h-4" />
            </div>
            <p className="font-semibold text-txt-primary text-xs">{p ? p.nombre : 'Producto desconocido'}</p>
          </div>
        );
      },
      sortable: true
    },
    {
      key: 'cantidad',
      label: 'Cantidad',
      render: (row) => <span className="font-mono text-xs font-bold text-danger">-{row.cantidad} und.</span>,
      sortable: true
    },
    {
      key: 'motivo',
      label: 'Motivo',
      render: (row) => <BadgeEstado estadoValor={row.motivo} />,
      sortable: true
    },
    {
      key: 'observaciones',
      label: 'Observaciones',
      render: (row) => <span className="text-xs text-txt-secondary max-w-[150px] block truncate" title={row.observaciones}>{row.observaciones || 'Sin anotaciones.'}</span>,
      sortable: false
    }
  ];

  const puedeCrearEntrada = puede('entradas.crear');
  const puedeCrearSalida = puede('salidas.crear');

  return (
    <div id={id || 'movimientos-view'} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Movimientos de inventario</h1>
          <p className="text-xs text-txt-secondary mt-1">
            Registro consolidado de Entradas (abastecimiento) y Salidas (ventas, mermas).
          </p>
        </div>

        {activeTab === 'entradas' ? (
          puedeCrearEntrada && (
            <button
              type="button"
              onClick={handleOpenCreateEntrada}
              disabled={productosFisicos.length === 0}
              className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-md transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" /> Nueva entrada
            </button>
          )
        ) : (
          puedeCrearSalida && (
            <button
              type="button"
              onClick={handleOpenCreateSalida}
              disabled={productosFisicos.length === 0}
              className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-md transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" /> Nueva salida
            </button>
          )
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {puede('entradas.ver') && <button
            type="button"
            onClick={() => onNavigate('entradas')}
            className={`whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
              activeTab === 'entradas'
                ? 'border-primary text-primary'
                : 'border-transparent text-txt-secondary hover:text-txt-primary hover:border-gray-300'
            }`}
          >
            <ArrowDownCircle className="w-4 h-4" />
            Entradas
          </button>}
          {puede('salidas.ver') && <button
            type="button"
            onClick={() => onNavigate('salidas')}
            className={`whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
              activeTab === 'salidas'
                ? 'border-primary text-primary'
                : 'border-transparent text-txt-secondary hover:text-txt-primary hover:border-gray-300'
            }`}
          >
            <ArrowUpCircle className="w-4 h-4" />
            Salidas
          </button>}
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'entradas' ? (
        <div className="space-y-4">
          {productosFisicos.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs flex gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">Antes de registrar una entrada:</p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5 font-medium">
                  <li>Debe registrar al menos un <strong>producto</strong>.</li>
                </ul>
              </div>
            </div>
          )}
          <DataTable
            columnas={entradasColumns}
            filas={entradas}
            paginacionConfig={{ pageSize: 8 }}
            emptyMessage="No se han registrado transacciones de entrada física todavía."
            cardGridClassName="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-50/40"
            renderCard={(row) => {
              const p = productos.find(pr => pr.id === row.producto_id);
              return (
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="shrink-0 rounded bg-primary/5 p-1 text-primary">
                        <Package className="w-4 h-4" />
                      </div>
                      <p className="truncate text-sm font-semibold text-txt-primary">
                        {p ? p.nombre : 'Producto desconocido'}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-bold text-success">+{row.cantidad} und.</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <BadgeEstado estadoValor="Ingreso" />
                  </div>
                  <div className="flex items-center border-t border-gray-100 pt-2 text-xs text-txt-secondary">
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {row.fecha}
                    </span>
                  </div>
                  {row.observaciones && (
                    <p className="border-t border-gray-100 pt-2 text-xs text-txt-secondary">{row.observaciones}</p>
                  )}
                </div>
              );
            }}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {productosFisicos.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs flex gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
              <p className="font-medium">Debe registrar productos antes de registrar mermas o salidas físicas.</p>
            </div>
          )}
          <DataTable
            columnas={salidasColumns}
            filas={salidas}
            paginacionConfig={{ pageSize: 8 }}
            emptyMessage="No se han registrado transacciones de salida física todavía."
            cardGridClassName="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-50/40"
            renderCard={(row) => {
              const p = productos.find(pr => pr.id === row.producto_id);
              return (
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="shrink-0 rounded bg-rose-50 p-1 text-rose-600">
                        <Package className="w-4 h-4" />
                      </div>
                      <p className="truncate text-sm font-semibold text-txt-primary">
                        {p ? p.nombre : 'Producto desconocido'}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-bold text-danger">-{row.cantidad} und.</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <BadgeEstado estadoValor={row.motivo} />
                  </div>
                  <div className="flex items-center border-t border-gray-100 pt-2 text-xs text-txt-secondary">
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {row.fecha}
                    </span>
                  </div>
                  {row.observaciones && (
                    <p className="border-t border-gray-100 pt-2 text-xs text-txt-secondary">{row.observaciones}</p>
                  )}
                </div>
              );
            }}
          />
        </div>
      )}

      {/* Entrada Modal */}
      {isEntradaModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="inventory-entry-title" onMouseDown={(event) => { if (event.target === event.currentTarget) closeEntrada(); }}>
          <div ref={entradaDialogRef} className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-gray-100 flex flex-col my-3 sm:my-0 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h2 id="inventory-entry-title" className="text-base font-bold text-txt-primary">Registrar entrada de inventario</h2>
              <button
                type="button"
                onClick={closeEntrada}
                disabled={saving}
                className="text-txt-secondary hover:text-txt-primary font-semibold text-lg"
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveEntrada} className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{formError}</span>
                </div>
              )}

              {/* El número de entrada se asigna automáticamente al guardar. */}
              <div className="space-y-1">
                <label htmlFor="entrada-fecha" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Fecha de recepción *
                </label>
                <input
                  type="date"
                  id="entrada-fecha"
                  autoFocus
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                  value={formFechaEntrada}
                  onChange={(e) => setFormFechaEntrada(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Seleccionar Producto *
                </label>
                <SearchSelect
                  ariaLabel="Producto de la entrada"
                  value={formProductoIdEntrada}
                  onChange={handleProductoEntradaChange}
                  placeholder="Buscar por código, nombre o categoría…"
                  options={productosFisicos.map(p => ({
                    value: String(p.id),
                    label: `${p.codigo} · ${p.nombre}`,
                    description: `${p.categoria || 'Sin categoría'} · Stock: ${p.stock_disponible ?? p.cantidad_disponible}`,
                    searchText: `${p.codigo} ${p.nombre} ${p.categoria}`,
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="entrada-cantidad" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Cantidad a ingresar *
                  </label>
                  <input
                    type="number"
                    id="entrada-cantidad"
                    step="1"
                    required
                    min="1"
                    max="1000000"
                    placeholder="Ej. 10"
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono font-bold"
                    value={formCantidadEntrada}
                    onChange={(e) => setFormCantidadEntrada(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="entrada-costo" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Costo unitario (RD$) *
                  </label>
                  <input
                    type="number"
                    id="entrada-costo"
                    required
                    step="0.01"
                    min="0"
                    inputMode="decimal"
                    placeholder="0.00"
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                    value={formPrecioCompra}
                    onChange={(e) => setFormPrecioCompra(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="entrada-observaciones" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Observaciones
                </label>
                <textarea
                  id="entrada-observaciones"
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary h-20 resize-none"
                  value={formObservacionesEntrada}
                  onChange={(e) => setFormObservacionesEntrada(e.target.value)}
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={closeEntrada}
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-secondary transition-colors hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark disabled:opacity-60 disabled:pointer-events-none"
                >
                  {saving ? 'Guardando…' : 'Registrar entrada'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Salida Modal */}
      {isSalidaModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="inventory-exit-title" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSalida(); }}>
          <div ref={salidaDialogRef} className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-gray-100 flex flex-col my-3 sm:my-0 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h2 id="inventory-exit-title" className="text-base font-bold text-txt-primary">Registrar salida de inventario</h2>
              <button
                type="button"
                onClick={closeSalida}
                disabled={saving}
                className="text-txt-secondary hover:text-txt-primary font-semibold text-lg"
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveSalida} className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <ShieldAlert className="w-5 h-5 shrink-0 text-danger" />
                  <span className="font-semibold">{formError}</span>
                </div>
              )}

              {/* El número de salida se asigna automáticamente al guardar. */}
              <div className="space-y-1">
                <label htmlFor="salida-fecha" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Fecha de registro *
                </label>
                <input
                  type="date"
                  id="salida-fecha"
                  autoFocus
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                  value={formFechaSalida}
                  onChange={(e) => setFormFechaSalida(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Seleccionar Producto *
                  </label>
                  <SearchSelect
                    ariaLabel="Producto de la salida"
                    value={formProductoIdSalida}
                    onChange={(productoId) => {
                      setFormProductoIdSalida(productoId);
                      setFormCantidadSalida('');
                    }}
                    placeholder="Buscar por código, nombre o categoría…"
                    options={productosFisicos.map(p => ({
                      value: String(p.id),
                      label: `${p.codigo} · ${p.nombre}`,
                      description: `${p.categoria || 'Sin categoría'} · Disponible: ${p.stock_disponible ?? p.cantidad_disponible}${(p.stock_disponible ?? p.cantidad_disponible) <= 0 ? ' · Agotado' : ''}`,
                      searchText: `${p.codigo} ${p.nombre} ${p.categoria}`,
                      disabled: (p.stock_disponible ?? p.cantidad_disponible) <= 0,
                    }))}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="salida-motivo" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Motivo *
                  </label>
                  <select
                    id="salida-motivo"
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-semibold"
                    value={formMotivo}
                    onChange={(e) => setFormMotivo(e.target.value as MotivoSalida)}
                  >
                    {MOTIVOS_OUTBOUND.map(mot => (
                      <option key={mot} value={mot}>{mot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="salida-cantidad" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Cantidad a retirar *
                </label>
                <input
                  type="number"
                  id="salida-cantidad"
                  step="1"
                  required
                  min="1"
                  max={productos.find(p => p.id === Number(formProductoIdSalida))?.stock_disponible ?? productos.find(p => p.id === Number(formProductoIdSalida))?.cantidad_disponible ?? undefined}
                  placeholder="Ej. 10"
                  disabled={!formProductoIdSalida}
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono font-bold"
                  value={formCantidadSalida}
                  onChange={(e) => setFormCantidadSalida(e.target.value)}
                />
                {formProductoIdSalida && (
                  <span className="text-[11px] text-txt-secondary flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-primary" />
                    Stock final: {' '}
                    <span className="font-bold">
                      {Math.max(0, (productos.find(p => p.id === Number(formProductoIdSalida))?.stock_disponible ?? productos.find(p => p.id === Number(formProductoIdSalida))?.cantidad_disponible ?? 0) - (Number(formCantidadSalida) || 0))}
                    </span>
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="salida-observaciones" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Observaciones
                </label>
                <textarea
                  id="salida-observaciones"
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary h-20 resize-none"
                  value={formObservacionesSalida}
                  onChange={(e) => setFormObservacionesSalida(e.target.value)}
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={closeSalida}
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-secondary transition-colors hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-rose-700 disabled:opacity-60 disabled:pointer-events-none"
                >
                  {saving ? 'Guardando…' : 'Confirmar Salida'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
