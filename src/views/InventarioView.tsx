/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useState, useMemo } from 'react';
import { Plus, AlertTriangle, Package, Info, Upload, X, Trash2, FileSpreadsheet, Download, CheckCircle2, RotateCcw } from 'lucide-react';
import { Producto, Entrada } from '../types';
import { StorageManager } from '../data';
import DataTable, { ColumnDef } from '../components/DataTable';
import BuscadorInstantaneo from '../components/BuscadorInstantaneo';
import BadgeEstado from '../components/BadgeEstado';
import { uploadProductoImagen, comprimirImagen } from '../utils/storage';
import { formatearMoneda } from '../utils/moneda';
import { costoActualPorFlor, calcularMargen } from '../utils/margen';
import { parseCsv } from '../utils/csv';
import { useModalDialog } from '../hooks/useModalDialog';

/** Una fila ya parseada y validada del CSV — `error` presente = no se envía al importar. */
interface FilaImportada {
  fila: number;
  tipo: 'Producto' | 'Servicio';
  nombre: string;
  categoria: string;
  precio_venta: number;
  costo_estimado: number;
  stock_minimo: number;
  estado: 'Activo' | 'Inactivo';
  descripcion: string;
  error?: string;
}

const quitarAcentos = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Mapea encabezados de forma flexible (case/acento-insensible, un par de alias). */
function parsearFilasImportacion(texto: string): FilaImportada[] {
  const filas = parseCsv(texto);
  if (filas.length === 0) return [];

  const encabezados = filas[0].map((h) => quitarAcentos(h.trim().toLowerCase()));
  const indiceDe = (alias: string[]) => {
    for (const a of alias) {
      const i = encabezados.indexOf(a);
      if (i >= 0) return i;
    }
    return -1;
  };

  const iNombre = indiceDe(['nombre']);
  if (iNombre === -1) {
    throw new Error('El CSV debe tener una columna "nombre".');
  }
  const iTipo = indiceDe(['tipo']);
  const iCategoria = indiceDe(['categoria']);
  const iPrecio = indiceDe(['precio_venta', 'precio']);
  const iCosto = indiceDe(['costo_estimado', 'costo']);
  const iStock = indiceDe(['stock_minimo', 'stock']);
  const iEstado = indiceDe(['estado']);
  const iDescripcion = indiceDe(['descripcion']);

  return filas.slice(1).map((cols, i): FilaImportada => {
    const get = (idx: number) => (idx >= 0 ? (cols[idx] ?? '').trim() : '');

    const nombre = get(iNombre);
    const tipo: 'Producto' | 'Servicio' = quitarAcentos(get(iTipo).toLowerCase()) === 'servicio' ? 'Servicio' : 'Producto';
    const precioRaw = get(iPrecio);
    const precio = Number(precioRaw.replace(',', '.'));
    const costoRaw = get(iCosto);
    const costo = Number((costoRaw || '0').replace(',', '.'));
    const stockRaw = get(iStock);
    const stockNum = stockRaw ? Number(stockRaw) : 5;
    const estado: 'Activo' | 'Inactivo' = quitarAcentos(get(iEstado).toLowerCase()) === 'inactivo' ? 'Inactivo' : 'Activo';

    let error: string | undefined;
    if (!nombre) error = 'Falta el nombre.';
    else if (!precioRaw || !Number.isFinite(precio) || precio < 0 || (tipo === 'Producto' && precio === 0)) error = tipo === 'Servicio' ? 'El precio base del servicio no puede ser negativo.' : 'El precio de venta debe ser mayor que cero.';
    else if (tipo === 'Servicio' && (!Number.isFinite(costo) || costo < 0)) error = 'Costo estimado inválido.';
    else if (tipo === 'Producto' && stockRaw && (!Number.isFinite(stockNum) || stockNum < 0)) error = 'Stock mínimo inválido.';

    return {
      fila: i + 2, // fila 1 = encabezado
      tipo,
      nombre,
      categoria: get(iCategoria),
      precio_venta: Number.isFinite(precio) ? precio : 0,
      costo_estimado: tipo === 'Servicio' && Number.isFinite(costo) ? costo : 0,
      stock_minimo: tipo === 'Servicio' ? 0 : Math.max(0, Math.floor(Number.isFinite(stockNum) ? stockNum : 5)),
      estado,
      descripcion: get(iDescripcion),
      error,
    };
  });
}

interface InventarioViewProps {
  id?: string;
  productos: Producto[];
  entradas: Entrada[];
  onRefreshData: () => void;
  puede: (permiso: string) => boolean;
}

export default function InventarioView({
  id,
  productos,
  entradas,
  onRefreshData,
  puede
}: InventarioViewProps) {
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  // Producto pendiente de confirmación de eliminación (abre el modal de aviso).
  const [productToDelete, setProductToDelete] = useState<Producto | null>(null);
  // Detalle de los 4 candados de integridad del producto pendiente: nos dice si
  // se puede borrar de verdad o solo desactivar, y por qué (stock, movimientos, etc.).
  const [deleteBlockers, setDeleteBlockers] = useState<{
    puedeEliminar: boolean;
    stock: number;
    entradas: number;
    salidas: number;
    cotizaciones: number;
  } | null>(null);

  // Form state. El código único no está aquí: lo genera la base al insertar y
  // el administrador no lo escribe ni lo ve al registrar el producto.
  // `formTipo` decide si el resto del form pide stock físico o no — inmutable
  // una vez guardado (igual que el código), ver supabase/tipos_producto.sql.
  const [formTipo, setFormTipo] = useState<'Producto' | 'Servicio'>('Producto');
  const [formNombre, setFormNombre] = useState('');
  const [formCategoria, setFormCategoria] = useState('');
  // El precio se maneja como texto para lograr un campo numérico moderno (sin
  // "0" pegado, permite decimales y escritura directa). Se convierte a número
  // únicamente al guardar, sin alterar cálculos ni valores almacenados.
  // Solo hay precio de VENTA: lo que costó cada compra se registra en su Entrada.
  const [formPrecioVenta, setFormPrecioVenta] = useState('');
  const [formCostoEstimado, setFormCostoEstimado] = useState('0');
  const [formStockMinimo, setFormStockMinimo] = useState(5);
  const [formEstado, setFormEstado] = useState<'Activo' | 'Inactivo'>('Activo');
  const [formImagenUrl, setFormImagenUrl] = useState('');
  const [formDescripcion, setFormDescripcion] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [generalBusy, setGeneralBusy] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [imagenError, setImagenError] = useState<string | null>(null);
  const [imagenProcesando, setImagenProcesando] = useState(false);

  // Importar CSV: previsualización de filas ya parseadas/validadas, resultado
  // del servidor tras enviar, y estado de carga/errores generales.
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importArchivoNombre, setImportArchivoNombre] = useState('');
  const [importFilas, setImportFilas] = useState<FilaImportada[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  const [importResultados, setImportResultados] = useState<Array<{ fila: number; ok: boolean; error?: string }> | null>(null);

  // Costo de la última compra por producto, para estimar la ganancia (margen).
  const costoPorProducto = useMemo(() => costoActualPorFlor(entradas), [entradas]);

  // Filtro único: barra de búsqueda por código o nombre del producto.
  const filteredProductos = useMemo(() => {
    return productos.filter(p =>
      p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.codigo.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [productos, searchTerm]);

  const servicioGeneral = productos.find((producto) => producto.es_servicio_general);
  const puedeAgregarORestaurarGeneral = servicioGeneral
    ? servicioGeneral.estado === 'Inactivo' && puede('productos.editar')
    : puede('productos.crear');

  const handleAddOrRestoreGeneral = async () => {
    setGeneralError(null);
    setGeneralBusy(true);
    try {
      await StorageManager.addOrRestoreGeneralService();
      onRefreshData();
    } catch (err: any) {
      setGeneralError(err?.message || 'No se pudo agregar o restaurar el servicio general.');
    } finally {
      setGeneralBusy(false);
    }
  };

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormTipo('Producto');
    setFormNombre('');
    setFormCategoria('');
    setFormPrecioVenta('');
    setFormCostoEstimado('0');
    setFormStockMinimo(5);
    setFormEstado('Activo');
    setFormImagenUrl('');
    setFormDescripcion('');
    setFormError(null);
    setDeleteError(null);
    setImagenError(null);
    setImagenProcesando(false);
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (producto: Producto) => {
    setEditingProduct(producto);
    setFormTipo(producto.tipo);
    setFormNombre(producto.nombre);
    setFormCategoria(producto.categoria || '');
    setFormPrecioVenta(producto.precio_venta ? String(producto.precio_venta) : '');
    setFormCostoEstimado(String(producto.costo_estimado ?? 0));
    setFormStockMinimo(producto.stock_minimo);
    setFormEstado(producto.estado);
    setFormImagenUrl(producto.imagen_url || '');
    setFormDescripcion(producto.descripcion || '');
    setFormError(null);
    setDeleteError(null);
    setImagenError(null);
    setImagenProcesando(false);
    setIsModalOpen(true);
  };

  // Comprime la imagen y la sube al almacenamiento de archivos configurado,
  // guardando la URL pública resultante en el formulario.
  const handleImagenChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite volver a elegir el mismo archivo
    if (!file) return;

    setImagenError(null);
    setImagenProcesando(true);
    try {
      const blob = await comprimirImagen(file);
      const url = await uploadProductoImagen(blob);
      setFormImagenUrl(url);
    } catch (err) {
      setImagenError(err instanceof Error ? err.message : 'No se pudo cargar la imagen.');
    } finally {
      setImagenProcesando(false);
    }
  };

  // ==========================================================================
  // Importar CSV
  // ==========================================================================
  const handleOpenImport = () => {
    setImportArchivoNombre('');
    setImportFilas([]);
    setImportError(null);
    setImportResultados(null);
    setImportBusy(false);
    setIsImportModalOpen(true);
  };

  const handleDescargarPlantilla = () => {
    const encabezados = ['tipo', 'nombre', 'categoria', 'precio_venta', 'costo_estimado', 'stock_minimo', 'estado', 'descripcion'];
    const ejemplos = [
      ['Producto', 'Silla de oficina ergonómica', 'Muebles', '2500.00', '0', '5', 'Activo', 'Ajustable en altura'],
      ['Servicio', 'Consultoría contable', 'Consultoría', '1500.00', '500.00', '', 'Activo', 'Sesión de 1 hora'],
    ];
    const csv = [encabezados, ...ejemplos]
      .map((fila) => fila.map((v) => `"${v.replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'plantilla_productos.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSeleccionarArchivoImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError(null);
    setImportResultados(null);
    setImportArchivoNombre(file.name);
    try {
      const texto = await file.text();
      const filas = parsearFilasImportacion(texto);
      if (filas.length === 0) {
        setImportError('El archivo no tiene filas para importar.');
        setImportFilas([]);
        return;
      }
      if (filas.length > 1000) {
        setImportError(`El archivo tiene ${filas.length} filas; el máximo por importación es 1000.`);
        setImportFilas([]);
        return;
      }
      setImportFilas(filas);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'No se pudo leer el archivo. Verifica que sea un CSV válido.');
      setImportFilas([]);
    }
  };

  const filasValidas = importFilas.filter((f) => !f.error);

  const handleImportar = async () => {
    if (filasValidas.length === 0) return;
    setImportBusy(true);
    setImportError(null);
    try {
      const { resultados } = await StorageManager.importarProductos(
        filasValidas.map((f) => ({
          tipo: f.tipo,
          nombre: f.nombre,
          categoria: f.categoria || undefined,
          precio_venta: f.precio_venta,
          costo_estimado: f.costo_estimado,
          stock_minimo: f.stock_minimo,
          estado: f.estado,
          descripcion: f.descripcion || undefined,
        }))
      );
      setImportResultados(resultados);
      onRefreshData();
    } catch {
      setImportError('No se pudo completar la importación. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setImportBusy(false);
    }
  };

  // Sanitiza la entrada de precios: solo dígitos y un punto decimal (positivos),
  // y elimina el cero a la izquierda al comenzar a escribir (0 -> se reemplaza).
  const handlePrecioChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const raw = e.target.value;
    if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
      setter(raw.replace(/^0+(?=\d)/, ''));
    }
  };

  // Form submit handler with validation rules
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // El código no se valida aquí: lo genera PostgreSQL al guardar.
    if (!formNombre.trim()) {
      setFormError('Por favor, complete todos los campos obligatorios (*).');
      return;
    }

    // Un servicio puede quedar en cero para acordar su precio en el documento.
    if (!Number.isFinite(Number(formPrecioVenta)) || Number(formPrecioVenta) < 0 || (formTipo === 'Producto' && Number(formPrecioVenta) === 0)) {
      setFormError(formTipo === 'Servicio' ? 'El precio base del servicio no puede ser negativo.' : 'El precio de venta debe ser mayor que cero.');
      return;
    }
    if (formTipo === 'Servicio' && (!Number.isFinite(Number(formCostoEstimado)) || Number(formCostoEstimado) < 0)) {
      setFormError('El costo estimado no puede ser negativo.');
      return;
    }
    if (formTipo === 'Producto' && formStockMinimo < 0) {
      setFormError('El stock mínimo no puede ser negativo.');
      return;
    }

    const productData = {
      tipo: formTipo,
      nombre: formNombre.trim(),
      categoria: formCategoria.trim() || undefined,
      precio_venta: Number(formPrecioVenta),
      costo_estimado: formTipo === 'Servicio' ? Number(formCostoEstimado) : 0,
      stock_minimo: formTipo === 'Servicio' ? 0 : Math.floor(formStockMinimo),
      estado: formEstado,
      imagen_url: formImagenUrl.trim() || undefined,
      descripcion: formDescripcion.trim() || undefined
    };

    setSaving(true);
    try {
      if (editingProduct) {
        await StorageManager.updateProduct({ ...editingProduct, ...productData });
      } else {
        await StorageManager.saveProduct(productData);
      }
    } catch (err: any) {
      setFormError(err?.message || 'No se pudo guardar el producto. Revisa tu conexión e inténtalo de nuevo.');
      setSaving(false);
      return;
    }
    setSaving(false);
    setIsModalOpen(false);
    onRefreshData();
  };

  // Paso 1: al pulsar el botón eliminar, analizamos los 4 candados de integridad
  // y abrimos el modal. Según el resultado, el modal ofrecerá borrar de verdad
  // (si no tiene historial) o solo desactivar (si lo tiene), explicando por qué.
  const handleDelete = async (producto: Producto) => {
    setDeleteError(null);
    try {
      const blockers = await StorageManager.getProductDeleteBlockers(producto.id);
      setDeleteBlockers(blockers);
      setProductToDelete(producto);
    } catch (err) {
      setDeleteError('No se pudo consultar el estado del producto. Revisa tu conexión e inténtalo de nuevo.');
    }
  };

  const handleCloseDeleteModal = () => {
    setProductToDelete(null);
    setDeleteBlockers(null);
  };

  // Paso 2a: borrado real. Solo disponible cuando el producto no tiene historial.
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    let success = false;
    try {
      success = await StorageManager.deleteProduct(productToDelete.id);
    } catch (err) {
      success = false;
    }
    if (success) {
      onRefreshData();
    } else {
      // Salvaguarda: si algo cambió entre abrir el modal y confirmar.
      const motivo = productToDelete.tipo === 'Servicio' ? 'Aparece en alguna cotización' : 'Tiene stock o movimientos asociados';
      setDeleteError(`No se puede eliminar "${productToDelete.nombre}". ${motivo}; puedes desactivarlo en su lugar.`);
    }
    handleCloseDeleteModal();
  };

  // Paso 2b: desactivación (soft delete). Conserva el historial pero deja el
  // producto en estado "Inactivo" para que ya no se use en el inventario.
  const handleDeactivate = async () => {
    if (!productToDelete) return;

    try {
      await StorageManager.updateProduct({ ...productToDelete, estado: 'Inactivo' });
      onRefreshData();
    } catch (err) {
      setDeleteError('No se pudo desactivar el producto. Revisa tu conexión e inténtalo de nuevo.');
    }
    handleCloseDeleteModal();
  };

  const puedeEditar = puede('productos.editar');
  const puedeEliminar = puede('productos.eliminar');

  // Table Column definitions
  const columns: ColumnDef<Producto>[] = [
    {
      key: 'codigo',
      label: 'Código',
      render: (row) => <span className="font-mono text-xs text-primary font-bold">{row.codigo}</span>,
      sortable: true
    },
    {
      key: 'nombre',
      label: 'Producto',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          {row.imagen_url ? (
            <img
              src={row.imagen_url}
              alt={row.nombre}
              className="w-10 h-10 rounded-lg object-cover border border-gray-100"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center text-primary">
              <Package className="w-5 h-5" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-semibold text-txt-primary">{row.nombre}</p>
              {row.tipo === 'Servicio' && (
                <span className="rounded-full bg-secondary/10 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-secondary">
                  Servicio
                </span>
              )}
            </div>
            <p className="text-xs text-txt-secondary">{row.categoria || 'Sin categoría'}</p>
          </div>
        </div>
      ),
      sortable: true
    },
    {
      key: 'precio_venta',
      label: 'P. Venta',
      render: (row) => <span className="font-mono text-xs font-bold text-primary">{row.es_servicio_general && row.precio_venta === 0 ? 'Por acordar' : formatearMoneda(row.precio_venta)}</span>,
      sortable: true
    },
    {
      key: 'margen',
      label: 'Ganancia',
      render: (row) => {
        if (!puede('costos.ver')) return <span className="text-[11px] text-txt-secondary">Restringido</span>;
        const m = calcularMargen(row.precio_venta, row.tipo === 'Servicio' ? row.costo_estimado : costoPorProducto.get(row.id));
        if (!m) {
          return <span className="text-[11px] text-txt-secondary" title="Aún sin compras registradas">Sin costo aún</span>;
        }
        const negativo = m.monto < 0;
        return (
          <div className={`font-mono text-xs font-bold ${negativo ? 'text-danger' : 'text-success'}`} title={`Costo última compra: ${formatearMoneda(m.costo)}`}>
            {formatearMoneda(m.monto)}
            <span className="ml-1 font-normal text-[11px] text-txt-secondary">({m.porcentaje.toFixed(0)}%)</span>
          </div>
        );
      },
      sortable: false
    },
    {
      key: 'cantidad_disponible',
      label: 'Stock Disponible',
      render: (row) => {
        if (row.tipo === 'Servicio') {
          return <span className="text-xs text-txt-secondary" title="Los servicios no llevan stock">—</span>;
        }
        const isLow = row.cantidad_disponible <= row.stock_minimo;
        return (
          <div className="flex items-center gap-1.5">
            <span className={`font-mono font-bold text-sm ${isLow ? 'text-danger' : 'text-txt-primary'}`}>
              {row.cantidad_disponible} unds.
            </span>
            {isLow && (
              <span className="p-0.5 bg-danger/10 text-danger rounded-full" title="Bajo stock mínimo crítico">
                <AlertTriangle className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
        );
      },
      sortable: true
    },
    {
      key: 'stock_minimo',
      label: 'Mínimo',
      render: (row) => row.tipo === 'Servicio'
        ? <span className="text-xs text-txt-secondary">—</span>
        : <span className="font-mono text-xs text-txt-secondary">{row.stock_minimo}</span>,
      sortable: true
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) => <BadgeEstado estadoValor={row.estado} />,
      sortable: true
    }
  ];

  const closeMainModal = useCallback(() => setIsModalOpen(false), []);
  const { dialogRef: mainModalRef } = useModalDialog(closeMainModal, isModalOpen);
  const { dialogRef: deleteModalRef } = useModalDialog(handleCloseDeleteModal, !!(productToDelete && deleteBlockers));
  const closeImportModal = useCallback(() => setIsImportModalOpen(false), []);
  const { dialogRef: importModalRef } = useModalDialog(closeImportModal, isImportModalOpen);

  return (
    <div id={id || 'inventario-view'} className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Productos y servicios</h1>
          <p className="text-xs text-txt-secondary">
            Consola centralizada del catálogo. En los productos con stock, las existencias se actualizan únicamente mediante Entradas y Salidas.
          </p>
        </div>
        {(puede('productos.crear') || puedeAgregarORestaurarGeneral) && (
          <div className="flex flex-wrap gap-2 shrink-0">
            {puedeAgregarORestaurarGeneral && (
              <button
                type="button"
                onClick={handleAddOrRestoreGeneral}
                disabled={generalBusy}
                className="bg-white border border-primary/20 hover:bg-primary/5 text-primary text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors disabled:opacity-50"
              >
                <RotateCcw className={`w-4 h-4 ${generalBusy ? 'animate-spin' : ''}`} />
                {servicioGeneral ? 'Restaurar servicio general' : 'Agregar servicio general'}
              </button>
            )}
            {puede('productos.crear') && (
              <>
                <button
                  type="button"
                  onClick={handleOpenImport}
                  className="bg-white border border-gray-200 hover:bg-gray-50 text-txt-primary text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Importar CSV
                </button>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-colors"
                >
                  <Plus className="w-4 h-4" /> Registrar producto o servicio
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Database error or restriction messages */}
      {(deleteError || generalError) && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex gap-3 animate-shake">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{deleteError || generalError}</p>
        </div>
      )}

      {/* Barra de búsqueda: única forma de filtrar el inventario. */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <BuscadorInstantaneo
          placeholder="Buscar por código o nombre..."
          valorActual={searchTerm}
          onSearch={setSearchTerm}
        />
      </div>

      {/* Main DataTable */}
      <DataTable
        columnas={columns}
        filas={filteredProductos}
        paginacionConfig={{ pageSize: 8 }}
        onEdit={puedeEditar ? handleOpenEdit : undefined}
        onDelete={puedeEliminar ? handleDelete : undefined}
        editLabel="Editar artículo"
        deleteLabel="Eliminar"
        showActionLabels
        emptyMessage={searchTerm ? `Sin resultados para "${searchTerm}"` : 'No se encontraron productos o servicios registrados que coincidan con los filtros seleccionados.'}
        cardGridClassName="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-gray-50/40"
        renderCard={(row) => {
          const isLow = row.tipo === 'Producto' && row.cantidad_disponible <= row.stock_minimo;
          return (
            <div className="flex h-full flex-col gap-2">
              <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-gray-100 bg-primary/5">
                {row.imagen_url ? (
                  <img
                    src={row.imagen_url}
                    alt={row.nombre}
                    className="h-full w-full object-cover object-center"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-primary">
                    <Package className="h-8 w-8 opacity-60" />
                  </div>
                )}
                <div className="absolute right-1.5 top-1.5">
                  <BadgeEstado estadoValor={row.estado} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[11px] font-bold text-primary">{row.codigo}</span>
                {isLow && (
                  <span className="flex items-center gap-0.5 rounded-full bg-danger/10 px-1.5 py-0.5 text-[11px] font-bold text-danger" title="Bajo stock mínimo">
                    <AlertTriangle className="h-3 w-3" />
                    Bajo
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight text-txt-primary line-clamp-2">{row.nombre}</p>
                <p className="truncate text-[11px] text-txt-secondary">{row.categoria || 'Sin categoría'}</p>
              </div>

              <div className="mt-auto grid grid-cols-2 gap-2 border-t border-gray-100 pt-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">P. Venta</p>
                  {/* El importe en RD$ es más largo que en $: se recorta antes de desbordar la tarjeta. */}
                  <p className="truncate font-mono text-sm font-bold tabular-nums text-primary" title={row.es_servicio_general && row.precio_venta === 0 ? 'Precio por acordar' : formatearMoneda(row.precio_venta)}>
                    {row.es_servicio_general && row.precio_venta === 0 ? 'Por acordar' : formatearMoneda(row.precio_venta)}
                  </p>
                </div>
                <div className="min-w-0 text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">
                    {row.tipo === 'Servicio' ? 'Tipo' : 'Stock'}
                  </p>
                  <p className={`font-mono text-sm font-bold ${isLow ? 'text-danger' : 'text-txt-primary'}`}>
                    {row.tipo === 'Servicio' ? 'Servicio' : row.cantidad_disponible}
                  </p>
                </div>
              </div>

              {(() => {
                const m = puede('costos.ver') ? calcularMargen(row.precio_venta, row.tipo === 'Servicio' ? row.costo_estimado : costoPorProducto.get(row.id)) : null;
                return (
                  <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Ganancia</p>
                    {m ? (
                      <p className={`truncate font-mono text-xs font-bold tabular-nums ${m.monto < 0 ? 'text-danger' : 'text-success'}`}>
                        {formatearMoneda(m.monto)} <span className="font-normal text-txt-secondary">({m.porcentaje.toFixed(0)}%)</span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-txt-secondary">{puede('costos.ver') ? 'Sin costo aún' : 'Restringido'}</p>
                    )}
                  </div>
                );
              })()}
            </div>
          );
        }}
      />

      {/* Create / Edit Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start justify-center sm:items-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label={editingProduct ? 'Editar producto o servicio' : 'Nuevo producto o servicio'}>
          <div ref={mainModalRef} className="bg-white rounded-2xl shadow-xl w-full max-w-xl border border-gray-100 flex flex-col my-3 sm:my-8 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-hidden">
            <div className="shrink-0 px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h2 className="text-base font-bold text-txt-primary">
                {editingProduct
                  ? `Editar ${editingProduct.tipo === 'Servicio' ? 'servicio' : 'producto'}: ${editingProduct.nombre}`
                  : `Registrar ${formTipo === 'Servicio' ? 'servicio' : 'producto'}`}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-txt-secondary hover:text-txt-primary font-semibold text-lg"
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
              {formError && (
                <div role="alert" aria-live="polite" className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{formError}</span>
                </div>
              )}

              {editingProduct?.tipo === 'Producto' && (
                <div className="rounded-xl border border-sky-100 bg-sky-50 px-3 py-2.5 text-xs text-sky-800">
                  Existencia actual en esta sucursal: <span className="font-bold">{editingProduct.cantidad_disponible}</span>. Para corregir cantidades usa una Entrada o Salida, así el ajuste queda registrado.
                </div>
              )}

              {/* Tipo: decide si el resto del form pide stock — inmutable una vez
                  guardado (mismo motivo que el código: reclasificar un producto con
                  historial de movimientos lo dejaría huérfano). */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Tipo *
                </label>
                {editingProduct ? (
                  <p className="text-sm font-semibold text-txt-primary">
                    {formTipo === 'Servicio' ? 'Servicio' : 'Producto'}{' '}
                    <span className="text-[11px] font-normal text-txt-secondary">(no se puede cambiar una vez guardado)</span>
                  </p>
                ) : (
                  <fieldset>
                    <legend className="sr-only">Tipo de artículo</legend>
                    <div className="flex gap-4 pt-1">
                      <label className="flex items-center gap-2 text-xs font-semibold text-txt-primary cursor-pointer">
                        <input
                          type="radio"
                          name="radio-tipo"
                          checked={formTipo === 'Producto'}
                          onChange={() => setFormTipo('Producto')}
                          className="text-primary focus:ring-primary"
                        />
                        Producto (con stock)
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-txt-primary cursor-pointer">
                        <input
                          type="radio"
                          name="radio-tipo"
                          checked={formTipo === 'Servicio'}
                          onChange={() => setFormTipo('Servicio')}
                          className="text-primary focus:ring-primary"
                        />
                        Servicio (sin stock)
                      </label>
                    </div>
                  </fieldset>
                )}
              </div>

              {/* Informative advice */}
              {!editingProduct && formTipo === 'Producto' && (
                <div className="bg-blue-50 border border-blue-200 text-blue-800 p-3 rounded-lg text-xs flex gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Importante:</strong> Los productos nuevos inician obligatoriamente con stock físico en cero (0) por regla de negocio. Para agregar existencias, guarde el producto e ingrese un movimiento en el módulo de <strong>Entradas</strong>.
                  </span>
                </div>
              )}

              {/* El código único lo genera la base al insertar. No se pide al
                  registrar; al editar solo se muestra, porque es inmutable. */}
              <div className={`grid grid-cols-1 gap-4 ${editingProduct ? 'md:grid-cols-2' : ''}`}>
                {editingProduct && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                      Código Único
                    </label>
                    <input
                      type="text"
                      readOnly
                      aria-readonly="true"
                      aria-label="Código único"
                      className="block w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-sm text-txt-secondary focus:outline-none"
                      value={editingProduct.codigo}
                    />
                    <span className="text-[11px] text-txt-secondary block">
                      El código único no se puede editar una vez guardado.
                    </span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    {formTipo === 'Servicio' ? 'Nombre del Servicio *' : 'Nombre del Producto *'}
                  </label>
                  <input
                    type="text"
                    aria-label={formTipo === 'Servicio' ? 'Nombre del servicio' : 'Nombre del producto'}
                    autoFocus
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder={formTipo === 'Servicio' ? 'Ej: Consultoría, reparación, corte de cabello...' : 'Ej: Silla de oficina ergonómica'}
                    value={formNombre}
                    onChange={(e) => setFormNombre(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Categoría (Opcional)
                </label>
                <input
                  type="text"
                  aria-label="Categoría"
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  placeholder={formTipo === 'Servicio' ? 'Ej: Belleza, Mantenimiento, Consultoría...' : 'Ej: Electrónica, Ropa, Alimentos...'}
                  value={formCategoria}
                  onChange={(e) => setFormCategoria(e.target.value)}
                />
              </div>

              <div className={`grid grid-cols-1 gap-4 ${formTipo === 'Producto' ? 'md:grid-cols-2' : ''}`}>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Precio Venta (RD$) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label={formTipo === 'Servicio' ? 'Precio base del servicio' : 'Precio de venta'}
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder="0.00"
                    value={formPrecioVenta}
                    onChange={(e) => handlePrecioChange(e, setFormPrecioVenta)}
                  />
                </div>

                {formTipo === 'Servicio' && <p className="mt-1 text-[11px] text-txt-secondary">Puede ser 0; el precio final se define en cada cotización o factura.</p>}
                {formTipo === 'Servicio' && puede('costos.ver') && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                      Costo estimado (RD$)
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label="Costo estimado del servicio"
                      className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      placeholder="0.00"
                      value={formCostoEstimado}
                      onChange={(e) => handlePrecioChange(e, setFormCostoEstimado)}
                    />
                    <span className="text-[11px] text-txt-secondary">Usa 0 cuando el servicio no tenga costo directo.</span>
                  </div>
                )}

                {formTipo === 'Producto' && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                      Stock Mínimo Alerta *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      aria-label="Stock mínimo de alerta"
                      className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      value={formStockMinimo}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => setFormStockMinimo(parseInt(e.target.value) || 0)}
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    {formTipo === 'Servicio' ? 'Imagen del Servicio (Opcional)' : 'Imagen del Producto (Opcional)'}
                  </label>

                  {formImagenUrl ? (
                    <div className="flex items-center gap-3">
                      <img
                        src={formImagenUrl}
                        alt={formTipo === 'Servicio' ? 'Vista previa del servicio' : 'Vista previa del producto'}
                        className="h-16 w-16 rounded-lg object-cover border border-gray-200"
                      />
                      <div className="flex flex-col items-start gap-1.5">
                        {/* Solo se permite CAMBIAR la imagen seleccionando otra.
                            Se quitó el botón "Quitar imagen" para evitar borrados
                            accidentales por un mal toque en móvil. */}
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark">
                          <Upload className="w-3.5 h-3.5" />
                          {imagenProcesando ? 'Subiendo…' : 'Cambiar imagen'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImagenChange}
                            disabled={imagenProcesando}
                          />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3 py-4 text-center transition-colors hover:border-primary hover:bg-primary/5">
                      <Upload className="w-5 h-5 text-primary" />
                      <span className="text-xs font-semibold text-txt-primary">
                        {imagenProcesando ? 'Subiendo imagen…' : 'Seleccionar de la galería'}
                      </span>
                      <span className="text-[11px] text-txt-secondary">
                        Elige una foto de tu dispositivo (galería, cámara o archivos)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImagenChange}
                        disabled={imagenProcesando}
                      />
                    </label>
                  )}

                  {imagenError && (
                    <p className="text-[11px] font-medium text-danger">{imagenError}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Estado de Comercialización *
                  </label>
                  <div className="flex gap-4 pt-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-txt-primary cursor-pointer">
                      <input
                        type="radio"
                        name="radio-estado"
                        checked={formEstado === 'Activo'}
                        onChange={() => setFormEstado('Activo')}
                        className="text-primary focus:ring-primary"
                      />
                      Activo
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold text-txt-primary cursor-pointer">
                      <input
                        type="radio"
                        name="radio-estado"
                        checked={formEstado === 'Inactivo'}
                        onChange={() => setFormEstado('Inactivo')}
                        className="text-primary focus:ring-primary"
                      />
                      Inactivo
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Descripción Corta
                </label>
                <textarea
                  aria-label="Descripción corta"
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary h-20 resize-none"
                  placeholder={
                    formTipo === 'Servicio'
                      ? 'Detalles sobre el servicio: qué incluye, duración, condiciones, etc.'
                      : 'Detalles sobre el producto: materiales, especificaciones, uso, etc.'
                  }
                  value={formDescripcion}
                  onChange={(e) => setFormDescripcion(e.target.value)}
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-secondary transition-colors hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark disabled:opacity-60 disabled:pointer-events-none"
                >
                  {saving
                    ? 'Guardando…'
                    : editingProduct
                      ? `Actualizar ${formTipo === 'Servicio' ? 'Servicio' : 'Producto'}`
                      : `Guardar ${formTipo === 'Servicio' ? 'Servicio' : 'Producto'}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmación de eliminación / desactivación.
          - Si el producto no tiene historial → se ofrece borrado real.
          - Si lo tiene → se explican los candados y se ofrece desactivar. */}
      {productToDelete && deleteBlockers && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Eliminar producto o servicio">
          <div ref={deleteModalRef} className="my-3 bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden sm:my-0 sm:max-h-[calc(100dvh-2rem)]">
            {deleteBlockers.puedeEliminar ? (
              /* --- Caso A: sin historial, se puede borrar de verdad --- */
              <>
                <div className="min-h-0 flex-1 overflow-y-auto p-6 flex flex-col items-center text-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-danger/10 flex items-center justify-center text-danger">
                    <AlertTriangle className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-txt-primary">
                      ¿Eliminar {productToDelete.tipo === 'Servicio' ? 'este servicio' : 'este producto'}?
                    </h2>
                    <p className="text-sm text-txt-secondary leading-relaxed">
                      Estás a punto de eliminar{' '}
                      <span className="font-semibold text-txt-primary">"{productToDelete.nombre}"</span>{' '}
                      <span className="font-mono text-xs text-primary">({productToDelete.codigo})</span>.
                      {productToDelete.tipo === 'Servicio'
                        ? ' No aparece en ninguna cotización, así que se borrará de forma permanente.'
                        : ' No tiene stock ni movimientos registrados, así que se borrará de forma permanente.'}{' '}
                      Esta acción no se puede deshacer.
                    </p>
                  </div>
                </div>
                <div className="shrink-0 border-t border-gray-100 bg-white px-6 py-4 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCloseDeleteModal}
                    className="inline-flex flex-1 items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-secondary transition-colors hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-danger px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    Sí, eliminar
                  </button>
                </div>
              </>
            ) : (
              /* --- Caso B: tiene historial, no se puede borrar. Se explica y se ofrece desactivar --- */
              <>
                <div className="min-h-0 flex-1 overflow-y-auto p-6 flex flex-col items-center text-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                    <Info className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-txt-primary">
                      Este {productToDelete.tipo === 'Servicio' ? 'servicio' : 'producto'} no se puede eliminar
                    </h2>
                    <p className="text-sm text-txt-secondary leading-relaxed">
                      <span className="font-semibold text-txt-primary">"{productToDelete.nombre}"</span>{' '}
                      <span className="font-mono text-xs text-primary">({productToDelete.codigo})</span>{' '}
                      tiene información asociada que se dañaría al borrarlo. Motivos detectados:
                    </p>
                  </div>

                  {/* Detalle de los candados que están bloqueando el borrado */}
                  <ul className="w-full text-left text-sm space-y-2 bg-gray-50 border border-gray-100 rounded-xl p-4">
                    {/* Un Servicio nunca tiene stock ni movimientos (ver
                        supabase/tipos_producto.sql) — esos 3 candados no aplican. */}
                    {productToDelete.tipo === 'Producto' && deleteBlockers.stock > 0 && (
                      <li className="flex items-center gap-2 text-txt-primary">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-danger" />
                        Tiene <span className="font-semibold">{deleteBlockers.stock}</span> unidad(es) en stock disponible.
                      </li>
                    )}
                    {productToDelete.tipo === 'Producto' && deleteBlockers.entradas > 0 && (
                      <li className="flex items-center gap-2 text-txt-primary">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-danger" />
                        Registra <span className="font-semibold">{deleteBlockers.entradas}</span> entrada(s) de inventario.
                      </li>
                    )}
                    {productToDelete.tipo === 'Producto' && deleteBlockers.salidas > 0 && (
                      <li className="flex items-center gap-2 text-txt-primary">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-danger" />
                        Registra <span className="font-semibold">{deleteBlockers.salidas}</span> salida(s) de inventario.
                      </li>
                    )}
                    {deleteBlockers.cotizaciones > 0 && (
                      <li className="flex items-center gap-2 text-txt-primary">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-danger" />
                        Aparece en <span className="font-semibold">{deleteBlockers.cotizaciones}</span> detalle(s) de cotización.
                      </li>
                    )}
                  </ul>

                  <p className="text-xs text-txt-secondary leading-relaxed">
                    {productToDelete.estado === 'Activo'
                      ? 'Para conservar su historial puedes desactivarlo: dejará de estar disponible en el inventario, pero sus movimientos y cotizaciones se mantienen intactos.'
                      : productToDelete.tipo === 'Servicio'
                      ? 'Este servicio ya se encuentra Inactivo. Podrás eliminarlo cuando ya no aparezca en ninguna cotización.'
                      : 'Este producto ya se encuentra Inactivo. Podrás eliminarlo cuando su stock llegue a 0 y no tenga movimientos ni cotizaciones asociadas.'}
                  </p>
                </div>
                <div className="shrink-0 border-t border-gray-100 bg-white px-6 py-4 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCloseDeleteModal}
                    className="inline-flex flex-1 items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-secondary transition-colors hover:bg-gray-50"
                  >
                    Cerrar
                  </button>
                  {productToDelete.estado === 'Activo' && (
                    <button
                      type="button"
                      onClick={handleDeactivate}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-amber-700"
                    >
                      <X className="w-4 h-4" />
                      Desactivar {productToDelete.tipo === 'Servicio' ? 'servicio' : 'producto'}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Importar CSV */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start justify-center sm:items-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Importar productos desde CSV">
          <div ref={importModalRef} className="bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-gray-100 flex flex-col my-3 sm:my-8 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-hidden">
            <div className="shrink-0 px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h2 className="text-base font-bold text-txt-primary flex items-center gap-2">
                <FileSpreadsheet className="w-4.5 h-4.5 text-primary" /> Importar productos y servicios
              </h2>
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="rounded-lg p-2 text-txt-secondary hover:text-txt-primary"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
              <button
                type="button"
                onClick={handleDescargarPlantilla}
                className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:text-primary-dark"
              >
                <Download className="w-3.5 h-3.5" /> Descargar plantilla CSV de ejemplo
              </button>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Archivo CSV
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3 py-4 text-center transition-colors hover:border-primary hover:bg-primary/5">
                  <Upload className="w-4 h-4 text-primary" />
                  <span className="text-xs font-semibold text-txt-primary">
                    {importArchivoNombre || 'Seleccionar archivo .csv'}
                  </span>
                  <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleSeleccionarArchivoImport} />
                </label>
                <p className="text-[11px] text-txt-secondary">
                  Columnas esperadas: nombre* (única obligatoria), tipo, categoria, precio_venta*, costo_estimado, stock_minimo, estado, descripcion.
                </p>
              </div>

              {importError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{importError}</span>
                </div>
              )}

              {importFilas.length > 0 && !importResultados && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-txt-primary">
                    {filasValidas.length} de {importFilas.length} fila(s) listas para importar
                    {importFilas.length > filasValidas.length && (
                      <span className="font-normal text-danger"> · {importFilas.length - filasValidas.length} con errores (no se importarán)</span>
                    )}
                  </p>
                  <div className="max-h-64 overflow-y-auto rounded-xl border border-gray-100">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="sticky top-0 bg-gray-50">
                        <tr className="border-b border-gray-100 font-semibold text-txt-secondary uppercase tracking-wider">
                          <th className="px-3 py-2">Fila</th>
                          <th className="px-3 py-2">Nombre</th>
                          <th className="px-3 py-2">Tipo</th>
                          <th className="px-3 py-2 text-right">Precio</th>
                          <th className="px-3 py-2">Estado / Error</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {importFilas.map((f) => (
                          <tr key={f.fila} className={f.error ? 'bg-rose-50/60' : undefined}>
                            <td className="px-3 py-2 font-mono text-txt-secondary">{f.fila}</td>
                            <td className="px-3 py-2 font-semibold text-txt-primary">{f.nombre || '—'}</td>
                            <td className="px-3 py-2 text-txt-secondary">{f.tipo}</td>
                            <td className="px-3 py-2 text-right font-mono">{formatearMoneda(f.precio_venta)}</td>
                            <td className="px-3 py-2">
                              {f.error ? (
                                <span className="text-danger font-semibold">{f.error}</span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-success font-semibold">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> OK
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {importResultados && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-txt-primary">
                    {importResultados.filter((r) => r.ok).length} importado(s)
                    {importResultados.some((r) => !r.ok) && (
                      <span className="font-normal text-danger"> · {importResultados.filter((r) => !r.ok).length} fallido(s)</span>
                    )}
                  </p>
                  {importResultados.some((r) => !r.ok) && (
                    <ul className="max-h-40 overflow-y-auto rounded-xl border border-rose-100 bg-rose-50/60 p-3 space-y-1 text-xs text-rose-800">
                      {importResultados.filter((r) => !r.ok).map((r) => (
                        <li key={r.fila}>Fila {r.fila}: {r.error}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="shrink-0 px-4 sm:px-6 py-4 border-t border-gray-100 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="inline-flex flex-1 items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-secondary transition-colors hover:bg-gray-50"
              >
                {importResultados ? 'Cerrar' : 'Cancelar'}
              </button>
              {!importResultados && (
                <button
                  type="button"
                  onClick={handleImportar}
                  disabled={filasValidas.length === 0 || importBusy}
                  className="inline-flex flex-1 items-center justify-center rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {importBusy ? 'Importando…' : `Importar ${filasValidas.length} producto(s)`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
