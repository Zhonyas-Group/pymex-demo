/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  X, Plus, Minus, Trash2, ArrowLeft, CheckCircle, Download, Printer, AlertTriangle, Package, ShoppingBag,
} from 'lucide-react';
import { Producto, PerfilUsuario } from '../types';
import { StorageManager } from '../data';
import { fechaLocalISO } from '../utils/fecha';
import { useCart, disponibleDe } from '../utils/cart';
import { getDiscount } from '../utils/discount';
import { formatearMoneda } from '../utils/moneda';
import { construirCotizacionPdf, CotizacionPdfData } from '../utils/cotizacionPdf';
import { useModalDialog } from '../hooks/useModalDialog';
import LineObservationDialog, { LineObservationButton } from './LineObservationDialog';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  productos: Producto[];
  /** true = administrador autenticado (nombre/teléfono opcionales). */
  isAdmin: boolean;
  /** Recarga los datos tras crear la cotización. */
  onRefreshData?: () => void;
  /** Empresa emisora, para el nombre/logo del PDF de cotización. */
  perfil?: PerfilUsuario | null;
}

interface CartLine {
  lineaId: string;
  producto: Producto;
  cantidad: number;
  descripcionLinea: string;
  disponible: number;
  disc: ReturnType<typeof getDiscount>;
}

const money = formatearMoneda;

// Formatea el número de teléfono progresivamente como (000)000-0000 mientras se
// escribe (toma solo dígitos, máximo 10).
function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 10);
  if (d.length === 0) return '';
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)})${d.slice(3)}`;
  return `(${d.slice(0, 3)})${d.slice(3, 6)}-${d.slice(6)}`;
}

export default function CartDrawer({ open, onClose, productos, isAdmin, onRefreshData, perfil }: CartDrawerProps) {
  const empresaId = perfil?.empresaId ?? productos[0]?.empresa_id ?? null;
  const { items, increment, decrement, removeItem, setDescription, clear } = useCart(empresaId);

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [aplicaItbis, setAplicaItbis] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<CotizacionPdfData | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [printBusy, setPrintBusy] = useState(false);
  const [observationLineId, setObservationLineId] = useState<string | null>(null);

  // Líneas del carrito derivadas de `productos` (precio/descuento/stock siempre al día).
  const lines = useMemo<CartLine[]>(() => {
    return items
      .map((it) => {
        const producto = productos.find((p) => p.id === it.producto_id);
        if (!producto) return null;
        const disponible = disponibleDe(producto);
        const cantidad = it.cantidad;
        const base = getDiscount(producto.tipo === 'Servicio' ? 1 : cantidad, producto.precio_venta);
        const disc = producto.tipo === 'Servicio'
          ? { ...base, lineOriginal: base.unitOriginal * cantidad, lineFinal: base.unitFinal * cantidad, saved: 0 }
          : base;
        return {
          lineaId: it.linea_id,
          producto,
          cantidad,
          descripcionLinea: it.descripcion_linea,
          disponible,
          disc,
        };
      })
      .filter(Boolean) as CartLine[];
  }, [items, productos]);

  const totalOriginal = useMemo(() => lines.reduce((a, l) => a + l.disc.lineOriginal, 0), [lines]);
  const totalFinal = useMemo(() => lines.reduce((a, l) => a + l.disc.lineFinal, 0), [lines]);
  const totalSaved = totalOriginal - totalFinal;
  const itbis = isAdmin && aplicaItbis ? Math.round(totalFinal * 18) / 100 : 0;
  const totalConItbis = totalFinal + itbis;

  const cerrar = () => {
    if (busy || pdfBusy || printBusy) return;
    setStep('cart');
    setError(null);
    setAplicaItbis(false);
    onClose();
  };
  const observationLine = lines.find(line => line.lineaId === observationLineId);
  const closeObservation = () => setObservationLineId(null);
  const { dialogRef } = useModalDialog<HTMLDivElement>(cerrar, open && !observationLineId, !busy && !pdfBusy && !printBusy);

  if (!open) return null;

  // El catálogo siempre crea una cotización pendiente. Esto reserva la
  // disponibilidad para evitar sobreventa, pero no descuenta el inventario
  // físico ni sustituye el flujo formal de facturación.
  const handleConfirm = async () => {
    setError(null);
    if (lines.length === 0) {
      setError('Tu carrito está vacío.');
      return;
    }
    if (!isAdmin && (!nombre.trim() || !telefono.trim())) {
      setError('Por favor indica tu nombre y tu número de teléfono.');
      return;
    }
    // Validación de stock disponible antes de enviar (el servidor la reconfirma).
    const cantidadesFisicas = new Map<number, number>();
    for (const linea of lines) {
      if (linea.producto.tipo !== 'Producto') continue;
      cantidadesFisicas.set(linea.producto.id, (cantidadesFisicas.get(linea.producto.id) ?? 0) + linea.cantidad);
    }
    const sinStock = lines.find((linea) => (
      linea.producto.tipo === 'Producto'
      && (cantidadesFisicas.get(linea.producto.id) ?? 0) > linea.disponible
    ));
    if (sinStock) {
      setError(`Solo hay ${sinStock.disponible} unidad(es) disponibles de "${sinStock.producto.nombre}". Ajusta la cantidad.`);
      return;
    }

    const fecha = fechaLocalISO();
    setBusy(true);
    let numero: string | undefined;
    let err: string | undefined;
    const itemsConPrecio = lines.map((l) => ({
      producto_id: l.producto.id,
      cantidad: l.cantidad,
      precio_unitario_historico: l.disc.unitFinal,
      descripcion_linea: l.descripcionLinea.trim() || null,
    }));
    if (isAdmin) {
      ({ numero, error: err } = await StorageManager.crearCotizacionAdmin({
        nombre: nombre.trim() || undefined,
        telefono: telefono.trim() || undefined,
        fecha,
        aplicaItbis,
        items: itemsConPrecio,
      }));
    } else {
      if (!perfil?.empresaId) {
        setError('No se pudo determinar la tienda. Recarga la página e inténtalo de nuevo.');
        setBusy(false);
        return;
      }
      ({ numero, error: err } = await StorageManager.crearCotizacionPublica({
        empresaId: perfil.empresaId,
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        fecha,
        items: lines.map((l) => ({
          producto_id: l.producto.id,
          cantidad: l.cantidad,
          descripcion_linea: l.descripcionLinea.trim() || null,
        })),
      }));
    }
    setBusy(false);

    if (err) {
      setError(err);
      return;
    }

    // Instantánea para el PDF (mismos precios con descuento que guarda el servidor).
    setSuccessData({
      numero: numero ?? '',
      fecha,
      clienteNombre: nombre.trim(),
      clienteTelefono: telefono.trim(),
      items: lines.map((l) => ({
        codigo: l.producto.codigo,
        nombre: l.producto.nombre,
        cantidad: l.cantidad,
        precioUnitario: l.disc.unitFinal,
        subtotal: l.disc.lineFinal,
        esServicio: l.producto.tipo === 'Servicio',
        descripcion: l.descripcionLinea.trim() || null,
      })),
      subtotal: totalFinal,
      aplicaItbis,
      itbis,
      total: totalConItbis,
      empresaNombre: perfil?.empresaNombre || 'Cotización',
      empresaLogoUrl: perfil?.empresaLogoUrl,
      empresaRazonSocial: perfil?.empresaDatos?.razon_social,
      empresaRnc: perfil?.empresaDatos?.rnc,
      empresaTelefono: perfil?.empresaDatos?.telefono,
      empresaCorreo: perfil?.empresaDatos?.correo,
      empresaDireccion: perfil?.empresaDatos?.mostrar_direccion_documentos ? perfil.empresaDatos.direccion : null,
      empresaMensaje: perfil?.empresaDatos?.mensaje_documentos,
      empresaTema: perfil?.empresaTema,
      estadoDocumento: 'Pendiente',
      tipoDocumento: 'Cotización',
    });
    clear();
    setAplicaItbis(false);
    onRefreshData?.();
    setStep('success');
  };

  const handleDescargarPdf = async () => {
    if (!successData) return;
    setPdfBusy(true);
    try {
      const { doc, fileName } = await construirCotizacionPdf(successData);
      doc.save(fileName);
    } catch {
      /* silencioso: el usuario puede reintentar */
    } finally {
      setPdfBusy(false);
    }
  };

  const handleImprimirPdf = async () => {
    if (!successData) return;
    setPrintBusy(true);
    setError(null);
    try {
      const { doc } = await construirCotizacionPdf(successData);
      const url = URL.createObjectURL(doc.output('blob'));
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.src = url;
      iframe.onload = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setPrintBusy(false);
        window.setTimeout(() => { iframe.remove(); URL.revokeObjectURL(url); }, 60_000);
      };
      document.body.appendChild(iframe);
    } catch {
      setPrintBusy(false);
      setError('No se pudo abrir la impresión. Inténtalo nuevamente.');
    }
  };

  const finalizarYCerrar = () => {
    setNombre('');
    setTelefono('');
    setSuccessData(null);
    setStep('cart');
    onClose();
  };

  return (
    <>
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/40 backdrop-blur-xs" onClick={cerrar}>
      <div
        ref={dialogRef}
        className="flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-md"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-4">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="rounded-full p-1.5 text-txt-secondary transition-colors hover:bg-gray-100 hover:text-txt-primary"
                aria-label="Volver al carrito"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <h2 id="cart-drawer-title" className="text-base font-bold text-txt-primary">
              {step === 'cart' && 'Tu carrito'}
              {step === 'checkout' && 'Finalizar cotización'}
              {step === 'success' && 'Cotización enviada'}
            </h2>
          </div>
          <button
            type="button"
            onClick={cerrar}
            disabled={busy || pdfBusy || printBusy}
            className="rounded-full p-1.5 text-txt-secondary transition-colors hover:bg-gray-100 hover:text-txt-primary"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ---------------- PASO 1: CARRITO ---------------- */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto p-4">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <p className="text-sm font-semibold text-txt-primary">Tu carrito está vacío</p>
                  <p className="max-w-[240px] text-xs text-txt-secondary">
                    Agrega productos desde el catálogo y aparecerán aquí para armar tu cotización.
                  </p>
                </div>
              ) : (
                  <ul className="space-y-3">
                  {lines.map((l) => (
                    <li key={l.lineaId} className="flex gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-primary/5">
                        {l.producto.imagen_url ? (
                          <img src={l.producto.imagen_url} alt={l.producto.nombre} className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-primary">
                            <Package className="h-7 w-7 opacity-60" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold leading-tight text-txt-primary line-clamp-2">{l.producto.nombre}</p>
                          <button
                            type="button"
                            onClick={() => removeItem(l.lineaId)}
                            className="shrink-0 rounded-lg p-1 text-danger transition-colors hover:bg-rose-50"
                            aria-label={`Eliminar ${l.producto.nombre}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-0.5 flex items-center gap-2">
                          {l.disc.percent > 0 ? (
                            <>
                              <span className="text-xs text-txt-secondary line-through">{money(l.disc.unitOriginal)}</span>
                              <span className="text-sm font-bold text-primary">{money(l.disc.unitFinal)}</span>
                              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary">-{l.disc.percent}%</span>
                            </>
                          ) : (
                            <span className="text-sm font-bold text-primary">{money(l.disc.unitFinal)}</span>
                          )}
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          {/* Stepper */}
                          <div className="inline-flex items-center overflow-hidden rounded-lg border border-gray-200">
                            <button
                              type="button"
                              onClick={() => decrement(l.lineaId)}
                              className="flex h-8 w-8 items-center justify-center text-txt-secondary transition-colors hover:bg-gray-50 hover:text-txt-primary"
                              aria-label="Disminuir"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[2rem] px-1 text-center text-sm font-semibold text-txt-primary">{l.cantidad}</span>
                            <button
                              type="button"
                              onClick={() => increment(l.lineaId, l.disponible)}
                              disabled={l.cantidad >= l.disponible}
                              className="flex h-8 w-8 items-center justify-center text-txt-secondary transition-colors hover:bg-gray-50 hover:text-txt-primary disabled:cursor-not-allowed disabled:opacity-40"
                              aria-label="Aumentar"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="font-mono text-sm font-bold text-txt-primary">{money(l.disc.lineFinal)}</span>
                        </div>

                        {l.producto.tipo === 'Producto' && l.cantidad >= l.disponible && (
                          <p className="mt-1 text-[11px] font-semibold text-amber-600">Máx. disponible: {l.disponible}</p>
                        )}
                        <LineObservationButton
                          value={l.descripcionLinea}
                          itemName={l.producto.nombre}
                          onClick={() => setObservationLineId(l.lineaId)}
                          className="mt-2 w-full"
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <div className="shrink-0 space-y-3 border-t border-gray-100 p-4">
                {totalSaved > 0 && (
                  <div className="flex items-center justify-between text-xs font-semibold text-primary">
                    <span>Ahorro por descuentos</span>
                    <span>−{money(totalSaved)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-txt-primary">Total</span>
                  <span className="font-mono text-lg font-bold text-primary">{money(totalFinal)}</span>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={cerrar}
                    className="inline-flex flex-1 items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-primary transition-colors hover:bg-gray-50"
                  >
                    Seguir agregando
                  </button>
                  <button
                    type="button"
                    onClick={() => { setError(null); setStep('checkout'); }}
                    className="inline-flex flex-1 items-center justify-center rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark"
                  >
                    Finalizar cotización
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ---------------- PASO 2: CHECKOUT ---------------- */}
        {step === 'checkout' && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Datos de contacto */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-txt-secondary">Datos de contacto</h3>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-txt-secondary">
                    {isAdmin ? 'Nombre del cliente (opcional)' : 'Nombre completo *'}
                  </label>
                  <input
                    type="text"
                    aria-label={isAdmin ? 'Nombre del cliente' : 'Nombre completo'}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: María Pérez"
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-txt-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-txt-secondary">
                    {isAdmin ? 'Teléfono del cliente (opcional)' : 'Número de teléfono *'}
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    aria-label="Número de teléfono"
                    value={telefono}
                    onChange={(e) => setTelefono(formatPhone(e.target.value))}
                    placeholder="(000)000-0000"
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-mono text-txt-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Resumen */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-txt-secondary">Resumen de la cotización</h3>
                <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100">
                  {lines.map((l) => (
                    <li key={l.producto.id} className="flex items-center justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-txt-primary">{l.producto.nombre}</p>
                        <p className="text-xs text-txt-secondary">
                          {`${l.cantidad} × ${money(l.disc.unitFinal)}`}
                          {l.disc.percent > 0 && <span className="ml-1 font-semibold text-primary">(-{l.disc.percent}%)</span>}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-sm font-bold text-txt-primary">{money(l.disc.lineFinal)}</span>
                    </li>
                  ))}
                </ul>
                {totalSaved > 0 && (
                  <div className="flex items-center justify-between px-1 text-xs font-semibold text-primary">
                    <span>Ahorro por descuentos</span>
                    <span>−{money(totalSaved)}</span>
                  </div>
                )}
                {isAdmin && (
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5 text-xs font-semibold text-txt-primary">
                    <input type="checkbox" checked={aplicaItbis} onChange={e => setAplicaItbis(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                    Aplicar ITBIS (18%)
                  </label>
                )}
              </div>

              {error && (
                <div className="flex gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-danger" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="shrink-0 space-y-3 border-t border-gray-100 p-4">
              <p className="rounded-xl border border-sky-100 bg-sky-50 px-3 py-2 text-[11px] leading-relaxed text-sky-800">
                Guardar esta cotización reserva la disponibilidad, pero no descuenta la existencia física ni emite una factura.
              </p>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs"><span className="text-txt-secondary">Subtotal</span><span className="font-mono">{money(totalFinal)}</span></div>
                {itbis > 0 && <div className="flex items-center justify-between text-xs"><span className="text-txt-secondary">ITBIS (18%)</span><span className="font-mono">{money(itbis)}</span></div>}
                <div className="flex items-center justify-between"><span className="text-sm font-bold text-txt-primary">Total final</span><span className="font-mono text-lg font-bold text-primary">{money(totalConItbis)}</span></div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={busy}
                  className="inline-flex w-full flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark disabled:opacity-60"
                >
                  {busy ? 'Enviando…' : isAdmin ? 'Guardar cotización' : 'Enviar cotización'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* ---------------- PASO 3: ÉXITO ---------------- */}
        {step === 'success' && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-txt-primary">
                ¡Cotización enviada!
              </h3>
              <p className="text-sm text-txt-secondary">
                Tu solicitud quedó registrada como <strong>Pendiente</strong>
                {successData?.numero ? <> (N.º {successData.numero})</> : null}. La mercancía queda reservada, sin descontar el inventario físico, hasta que la empresa procese la venta.
              </p>
            </div>
            {error && <div className="flex w-full max-w-xs gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-left text-xs text-rose-800"><AlertTriangle className="h-4 w-4 shrink-0 text-danger" /><span>{error}</span></div>}
            <div className="flex w-full max-w-xs flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={handleDescargarPdf}
                disabled={pdfBusy || !successData}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-primary-dark disabled:opacity-60"
              >
                <Download className="h-4 w-4" /> {pdfBusy ? 'Generando PDF…' : 'Descargar PDF'}
              </button>
              <button
                type="button"
                onClick={handleImprimirPdf}
                disabled={printBusy || !successData}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-white px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 disabled:opacity-60"
              >
                <Printer className="h-4 w-4" /> {printBusy ? 'Abriendo impresión…' : 'Imprimir cotización'}
              </button>
              <button
                type="button"
                onClick={finalizarYCerrar}
                className="inline-flex items-center justify-center rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-txt-primary transition-colors hover:bg-gray-50"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
    <LineObservationDialog
      open={Boolean(observationLine)}
      itemName={observationLine?.producto.nombre || ''}
      value={observationLine?.descripcionLinea || ''}
      onSave={(value) => {
        if (observationLine) setDescription(observationLine.lineaId, value);
      }}
      onClose={closeObservation}
    />
    </>
  );
}
