import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Globe2, MapPin, Package, Maximize2, Minus, Phone, Plus, Search, ShoppingBag, ShoppingCart, Sparkles, X } from 'lucide-react';
import { Producto, PerfilUsuario } from '../types';
import { useCart, disponibleDe } from '../utils/cart';
import { getDiscount } from '../utils/discount';
import { formatearMoneda } from '../utils/moneda';
import CartDrawer from '../components/CartDrawer';
import { useModalDialog } from '../hooks/useModalDialog';

interface CatalogoViewProps {
  id?: string;
  productos: Producto[];
  /** Se mantiene por compatibilidad de rutas; el carrito ya no navega al agregar. */
  onNavigate?: (tab: string) => void;
  /** true cuando el catálogo se muestra dentro del panel (el logo ya está en la barra superior). */
  insidePanel?: boolean;
  /** true = administrador autenticado (en el checkout nombre/teléfono son opcionales). */
  isAdmin?: boolean;
  /** Recarga los datos tras crear una cotización desde el carrito. */
  onRefreshData?: () => void;
  /** Empresa emisora, para el nombre/logo del PDF de cotización (modo admin). */
  perfil?: PerfilUsuario | null;
}

const descriptionClampStyle: React.CSSProperties = {
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 3,
  overflow: 'hidden',
};

const formatPrice = formatearMoneda;

// Tarjeta de producto: imagen, nombre, precio, selector de cantidad y "Agregar al
// carrito" (respeta el stock disponible). No abre la creación de la cotización.
interface ProductCardProps {
  producto: Producto;
  onAdd: (producto: Producto, cantidad: number) => void;
  onOpen: (producto: Producto) => void;
}

function ProductCard({ producto, onAdd, onOpen }: ProductCardProps) {
  const esServicio = producto.tipo === 'Servicio';
  const disponible = disponibleDe(producto);
  const agotado = disponible <= 0;
  const [cantidad, setCantidad] = useState(1);
  const [added, setAdded] = useState(false);

  const cambiarCantidad = (next: number) => {
    if (next < 1) return;
    setCantidad(Math.min(next, disponible));
  };

  const handleAdd = () => {
    if (agotado) return;
    onAdd(producto, Math.min(cantidad, disponible));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
    setCantidad(1);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-[0_14px_34px_rgba(114,64,128,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(114,64,128,0.1)]">
      <button type="button" onClick={() => onOpen(producto)} className="relative block aspect-[4/5] overflow-hidden bg-rose-50 text-left" aria-label={`Ver detalles de ${producto.nombre}`}>
        {producto.imagen_url ? (
          <img
            src={producto.imagen_url}
            alt={producto.nombre}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-50 via-white to-purple-100 text-primary">
            <Package className="h-12 w-12 opacity-60" />
          </div>
        )}
        {agotado && (
          <span className="absolute left-3 top-3 rounded-full bg-danger px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow">
            Sin disponibilidad
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <h2
            className="text-lg font-semibold leading-tight text-txt-primary"
            style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden' }}
          >
            {producto.nombre}
          </h2>
          <p className="text-2xl font-bold tracking-tight text-primary">{formatPrice(producto.precio_venta)}</p>
        </div>

        {agotado ? (
          <p className="mt-auto text-xs font-bold text-danger">Producto temporalmente sin disponibilidad</p>
        ) : (
          <div className="mt-auto space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center overflow-hidden rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => cambiarCantidad(cantidad - 1)}
                  disabled={cantidad <= 1}
                  className="flex h-10 w-10 items-center justify-center text-txt-secondary transition-colors hover:bg-gray-50 hover:text-txt-primary disabled:opacity-40"
                  aria-label="Disminuir cantidad"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[2.25rem] px-1 text-center text-sm font-semibold text-txt-primary">{cantidad}</span>
                <button
                  type="button"
                  onClick={() => cambiarCantidad(cantidad + 1)}
                  disabled={cantidad >= disponible}
                  className="flex h-10 w-10 items-center justify-center text-txt-secondary transition-colors hover:bg-gray-50 hover:text-txt-primary disabled:opacity-40"
                  aria-label="Aumentar cantidad"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {esServicio ? (
                <span className="rounded-full bg-secondary/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-secondary">
                  Servicio
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-txt-secondary">Disp: {disponible}</span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark"
            >
              <ShoppingCart className="h-4 w-4" />
              {added ? '¡Agregado!' : 'Agregar al carrito'}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => onOpen(producto)}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-txt-secondary transition-colors hover:text-primary"
        >
          <Eye className="h-3.5 w-3.5" /> Ver detalles
        </button>
      </div>
    </article>
  );
}

export default function CatalogoView({ id, productos, insidePanel = false, isAdmin = false, onRefreshData, perfil }: CatalogoViewProps) {
  const empresaId = perfil?.empresaId ?? productos[0]?.empresa_id ?? null;
  const cart = useCart(empresaId);

  const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [cantidadError, setCantidadError] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [logoConError, setLogoConError] = useState<string | null>(null);

  const productosDisponibles = useMemo(() => {
    return productos
      .filter((p) => p.estado === 'Activo')
      .slice()
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [productos]);

  const productosFiltrados = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return productosDisponibles;
    return productosDisponibles.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        (p.categoria || '').toLowerCase().includes(q) ||
        (p.codigo || '').toLowerCase().includes(q) ||
        (p.descripcion || '').toLowerCase().includes(q)
    );
  }, [productosDisponibles, searchTerm]);

  // Desglose de precios/descuento del producto seleccionado en el modal de detalle.
  const disc = selectedProducto ? getDiscount(selectedProducto.tipo === 'Servicio' ? 1 : cantidad, selectedProducto.precio_venta) : null;
  const selectedTotal = disc ? disc.unitFinal * cantidad : 0;

  // Stock DISPONIBLE (físico − reservado). El Catálogo nunca muestra el físico.
  // Un 'Servicio' no tiene techo real (ver disponibleDe arriba).
  const esServicioSel = selectedProducto?.tipo === 'Servicio';
  const disponibleSel = selectedProducto ? disponibleDe(selectedProducto) : 0;
  const agotadoSel = disponibleSel <= 0;
  const LOW_STOCK_THRESHOLD = 5;
  const bajoStockSel = !esServicioSel && !agotadoSel && disponibleSel <= LOW_STOCK_THRESHOLD;

  const openDetails = (producto: Producto) => {
    setSelectedProducto(producto);
    setCantidad(1);
    setCantidadError(null);
    setZoomOpen(false);
  };

  const closeDetails = () => {
    setSelectedProducto(null);
    setCantidad(1);
    setCantidadError(null);
    setZoomOpen(false);
  };
  const { dialogRef: detailDialogRef } = useModalDialog(closeDetails, Boolean(selectedProducto) && !zoomOpen);
  const { dialogRef: zoomDialogRef } = useModalDialog(() => setZoomOpen(false), zoomOpen);

  // Agregar al carrito desde una tarjeta (sin abrir la creación de la cotización).
  const handleAddFromCard = (producto: Producto, qty: number) => {
    cart.addItem(producto.id, qty, disponibleDe(producto), producto.tipo === 'Servicio');
  };

  // Agregar al carrito desde el modal de detalle.
  const handleAddFromModal = () => {
    if (!selectedProducto) return;
    const disponible = disponibleDe(selectedProducto);
    if (disponible <= 0 || cantidad > disponible) return;
    cart.addItem(selectedProducto.id, cantidad, disponible, selectedProducto.tipo === 'Servicio');
    closeDetails();
  };

  return (
    <div id={id || 'catalogo-view'} className="space-y-6 pb-24">
      {insidePanel && (
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Catálogo</h1>
          <p className="mt-1 text-xs text-txt-secondary">Consulta los productos activos y prepara una cotización.</p>
        </div>
      )}
      {/* Encabezado de marca: se oculta en el panel (el logo ya está en la barra superior). */}
      {!insidePanel && (
        <div className="flex flex-col gap-4 rounded-[2rem] border border-gray-200 bg-white/80 p-4 shadow-[0_18px_40px_rgba(114,64,128,0.06)] backdrop-blur-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[1.6rem] border border-gray-200 bg-white p-2 shadow-sm ring-1 ring-black/5 sm:h-28 sm:w-28 sm:p-3">
              {perfil?.empresaLogoUrl && perfil.empresaLogoUrl !== logoConError ? (
                <img
                  src={perfil.empresaLogoUrl}
                  alt={`Logo de ${perfil.empresaNombre || 'la empresa'}`}
                  onError={() => setLogoConError(perfil!.empresaLogoUrl!)}
                  className="h-full w-full rounded-2xl object-contain"
                />
              ) : (
                <Package className="h-10 w-10 text-primary sm:h-14 sm:w-14" />
              )}
            </div>
            <div className="min-w-0 space-y-2">
              <h1 className="sr-only">Catálogo</h1>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-primary-dark">
                <ShoppingBag className="h-3.5 w-3.5" />
                Tienda
              </div>
              <h2 className="text-xl font-bold text-txt-primary sm:text-2xl">{perfil?.empresaNombre || 'Catálogo'}</h2>
              <p className="max-w-md text-sm text-txt-secondary">
                Explora nuestros productos, agrégalos al carrito y arma tu cotización.
              </p>
              {perfil?.empresaDatos && (
                <div className="flex max-w-2xl flex-wrap gap-x-4 gap-y-1 text-xs text-txt-secondary">
                  {(perfil.empresaDatos.telefono || perfil.empresaDatos.whatsapp) && (
                    <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-primary" />{perfil.empresaDatos.whatsapp || perfil.empresaDatos.telefono}</span>
                  )}
                  {perfil.empresaDatos.direccion && (
                    <span className="inline-flex min-w-0 items-start gap-1.5 break-words"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{perfil.empresaDatos.direccion}</span>
                  )}
                  {perfil.empresaDatos.sitio_web && (
                    <a href={perfil.empresaDatos.sitio_web} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"><Globe2 className="h-3.5 w-3.5" />Sitio web</a>
                  )}
                  {perfil.empresaDatos.instagram && <span className="break-all">Instagram: {perfil.empresaDatos.instagram}</span>}
                  {perfil.empresaDatos.facebook && <span className="break-all">Facebook: {perfil.empresaDatos.facebook}</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {productosDisponibles.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-gray-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-txt-primary">No hay productos activos</h2>
          <p className="mt-1 text-sm text-txt-secondary">
            Cuando existan productos activos en el inventario, aparecerán aquí para ser cotizados.
          </p>
        </div>
      ) : (
        <>
          {/* Buscador — responsive en móvil, iPad y desktop */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-secondary" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre, categoría o código..."
              className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-11 pr-11 text-sm text-txt-primary shadow-[0_10px_30px_rgba(114,64,128,0.05)] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              aria-label="Buscar productos"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-txt-secondary transition-colors hover:bg-gray-100 hover:text-txt-primary"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {productosFiltrados.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-gray-200 bg-white p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Search className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-txt-primary">Sin resultados</h2>
              <p className="mt-1 text-sm text-txt-secondary">
                No se encontraron productos que coincidan con “{searchTerm}”. Prueba con otro término.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {productosFiltrados.map((producto) => (
                <React.Fragment key={producto.id}>
                  <ProductCard producto={producto} onAdd={handleAddFromCard} onOpen={openDetails} />
                </React.Fragment>
              ))}
            </div>
          )}
        </>
      )}

      {/* Botón flotante del carrito (siempre accesible). */}
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-[0_10px_30px_rgba(189,39,120,0.4)] transition-transform hover:scale-105 lg:bottom-5"
        aria-label="Abrir carrito"
      >
        <ShoppingCart className="h-6 w-6" />
        {cart.count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-primary shadow">
            {cart.count}
          </span>
        )}
      </button>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        productos={productos}
        isAdmin={isAdmin}
        onRefreshData={onRefreshData}
        perfil={perfil}
      />

      {/* Modal de detalle del producto */}
      {selectedProducto && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="catalog-product-title" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDetails(); }}>
          <div ref={detailDialogRef} className="flex w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-white shadow-[0_28px_80px_rgba(114,64,128,0.24)] max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)]">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-txt-secondary">Vista de producto</p>
                <h2 id="catalog-product-title" className="mt-1 text-xl font-bold tracking-tight text-txt-primary sm:text-2xl">{selectedProducto.nombre}</h2>
              </div>
              <button
                type="button"
                onClick={closeDetails}
                className="rounded-full border border-gray-200 bg-white p-2 text-txt-secondary transition-colors hover:bg-gray-50 hover:text-txt-primary"
                aria-label="Cerrar detalle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid flex-1 min-h-0 overflow-y-auto lg:grid-cols-[1.1fr_0.9fr]">
              <div className="bg-gray-50 p-4 sm:p-6">
                <div className="relative overflow-hidden rounded-[1.75rem] bg-white shadow-sm">
                  {selectedProducto.imagen_url ? (
                    <img
                      src={selectedProducto.imagen_url}
                      alt={selectedProducto.nombre}
                      className="h-[280px] w-full cursor-zoom-in object-cover object-center sm:h-[420px] lg:h-[560px]"
                      onClick={() => setZoomOpen(true)}
                    />
                  ) : (
                    <div className="flex h-[280px] w-full items-center justify-center bg-gradient-to-br from-rose-50 via-white to-purple-100 text-primary sm:h-[420px] lg:h-[560px]">
                      <Package className="h-16 w-16 opacity-70" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-xs font-semibold text-txt-primary shadow-sm backdrop-blur transition-colors hover:bg-white"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Ampliar imagen
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between p-5 sm:p-6">
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-txt-secondary">Producto</p>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <h3 className="text-2xl font-bold tracking-tight text-txt-primary">{selectedProducto.nombre}</h3>
                      <p className="text-3xl font-bold tracking-tight text-primary">{formatPrice(selectedProducto.precio_venta)}</p>
                    </div>
                  </div>

                  <p className="text-sm leading-6 text-txt-secondary" style={descriptionClampStyle}>
                    {selectedProducto.descripcion || 'Producto disponible para selección y cotización inmediata.'}
                  </p>

                  <div className="rounded-[1.5rem] border border-gray-200 bg-gray-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-txt-secondary">Cantidad</p>
                        <p className="mt-1 text-sm text-txt-secondary">Ajusta la cantidad antes de agregarla al carrito.</p>
                        {esServicioSel ? (
                          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary">
                            <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                            La cantidad agrupa servicios iguales; agrega otro concepto si el detalle cambia
                          </p>
                        ) : agotadoSel ? (
                          <p className="mt-1 text-xs font-bold text-danger">Producto temporalmente sin disponibilidad</p>
                        ) : bajoStockSel ? (
                          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            ¡Últimas {disponibleSel} unidades!
                          </p>
                        ) : (
                          <p className="mt-1 text-xs font-semibold text-txt-secondary">Disponibles: {disponibleSel}</p>
                        )}
                      </div>
                      <div className="rounded-2xl bg-white px-4 py-3 shadow-sm min-w-[140px]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-txt-secondary">Total a pagar</p>
                        {disc?.percent ? (
                          <div className="mt-1 flex flex-col">
                            <p className="text-xs text-txt-secondary line-through">{formatPrice(disc.lineOriginal)}</p>
                            <p className="text-lg font-bold text-primary">{formatPrice(disc.lineFinal)}</p>
                          </div>
                        ) : (
                          <p className="mt-1 text-lg font-bold text-txt-primary">{formatPrice(selectedTotal)}</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3 max-sm:flex-col max-sm:items-stretch">
                      {!esServicioSel && <div className="inline-flex items-center overflow-hidden rounded-2xl border border-gray-200 bg-white max-sm:w-full max-sm:shadow-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setCantidadError(null);
                            setCantidad((current) => Math.max(1, current - 1));
                          }}
                          disabled={agotadoSel}
                          className="flex h-11 w-11 shrink-0 items-center justify-center text-txt-secondary transition-colors hover:bg-gray-50 hover:text-txt-primary disabled:opacity-40 disabled:cursor-not-allowed max-sm:h-12 max-sm:w-14 max-sm:text-txt-primary"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          max={Math.max(1, disponibleSel)}
                          value={cantidad}
                          disabled={agotadoSel}
                          onFocus={(event) => event.currentTarget.select()}
                          onChange={(event) => {
                            const next = Number(event.target.value);
                            const limpio = Number.isFinite(next) && next > 0 ? Math.floor(next) : 1;
                            if (limpio > disponibleSel) {
                              setCantidad(Math.max(1, disponibleSel));
                              setCantidadError(`Solo hay ${disponibleSel} unidad(es) disponibles de este producto.`);
                            } else {
                              setCantidad(limpio);
                              setCantidadError(null);
                            }
                          }}
                          className="h-11 w-20 max-sm:h-12 max-sm:w-0 max-sm:flex-1 border-x border-gray-200 text-center text-sm font-semibold text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-40 disabled:cursor-not-allowed max-sm:text-base max-sm:[appearance:textfield] max-sm:[&::-webkit-outer-spin-button]:appearance-none max-sm:[&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setCantidadError(null);
                            setCantidad((current) => Math.min(Math.max(1, disponibleSel), current + 1));
                          }}
                          disabled={agotadoSel || cantidad >= disponibleSel}
                          className="flex h-11 w-11 shrink-0 items-center justify-center text-txt-secondary transition-colors hover:bg-gray-50 hover:text-txt-primary disabled:opacity-40 disabled:cursor-not-allowed max-sm:h-12 max-sm:w-14 max-sm:text-txt-primary"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>}

                      <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-3 text-sm text-txt-secondary max-sm:w-full">
                        <div className="flex flex-col">
                          <span>
                            Precio unitario:{' '}
                            {disc?.percent ? (
                              <>
                                <span className="mr-1 text-xs line-through">{formatPrice(disc.unitOriginal)}</span>
                                <span className="font-semibold text-primary">{formatPrice(disc.unitFinal)}</span>
                              </>
                            ) : (
                              <span className="font-semibold text-txt-primary">{formatPrice(selectedProducto.precio_venta)}</span>
                            )}
                          </span>
                          {disc && disc.percent > 0 && (
                            <span className="mt-1 flex items-center gap-1 text-xs font-medium text-primary">
                              <Sparkles className="h-3 w-3" />
                              {disc.percent}% dto. (Ahorras {formatPrice(disc.saved)})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {cantidadError && (
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-danger">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-danger" />
                        {cantidadError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={closeDetails}
                    className="inline-flex flex-1 items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-primary transition-colors hover:bg-gray-50 max-sm:w-full max-sm:min-h-[3rem]"
                  >
                    Seguir viendo
                  </button>
                  <button
                    type="button"
                    onClick={handleAddFromModal}
                    disabled={agotadoSel}
                    className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl max-sm:border max-sm:border-transparent bg-primary px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(189,39,120,0.22)] transition-colors hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary max-sm:w-full max-sm:min-h-[3rem]"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {agotadoSel ? 'Sin disponibilidad' : 'Agregar al carrito'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Visor de imagen ampliada */}
      {zoomOpen && selectedProducto && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="catalog-image-title" onMouseDown={(event) => { if (event.target === event.currentTarget) setZoomOpen(false); }}>
          <div ref={zoomDialogRef} className="relative w-full max-w-6xl">
            <h2 id="catalog-image-title" className="sr-only">Imagen ampliada de {selectedProducto.nombre}</h2>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-txt-primary shadow-sm transition-colors hover:bg-white"
              aria-label="Cerrar visor"
            >
              <X className="h-5 w-5" />
            </button>
            {selectedProducto.imagen_url ? (
              <img
                src={selectedProducto.imagen_url}
                alt={selectedProducto.nombre}
                className="max-h-[92vh] w-full rounded-[2rem] object-contain shadow-2xl"
              />
            ) : (
              <div className="flex min-h-[60vh] items-center justify-center rounded-[2rem] bg-white text-primary">
                <Package className="h-20 w-20 opacity-70" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
