import React, { useEffect, useMemo, useState } from 'react';
import { useModalDialog } from '../hooks/useModalDialog';
import { AlertTriangle, Boxes, Plus, Save, Send, Trash2, X } from 'lucide-react';
import SearchSelect from './SearchSelect';
import { StorageManager } from '../data';
import type { Producto, SolicitudTransferencia, Sucursal } from '../types';

export interface SolicitudMercanciaPayload {
  sucursalOrigenId: number;
  items: Array<{ producto_id: number; cantidad: number }>;
  observaciones?: string;
  enviar: boolean;
}

type ItemEditor = { producto_id: number; cantidad: string };

interface Props {
  activa: number;
  sucursales: Sucursal[];
  productos: Producto[];
  solicitud?: SolicitudTransferencia | null;
  origenInicial?: number;
  itemsIniciales?: Array<{ producto_id: number; cantidad: number }>;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: SolicitudMercanciaPayload) => Promise<void>;
}

export default function SolicitudMercanciaDialog({ activa, sucursales, productos, solicitud, origenInicial, itemsIniciales = [], busy, onClose, onSave }: Props) {
  const origenes = useMemo(() => sucursales.filter((s) => s.id !== activa && s.estado === 'Activa'), [activa, sucursales]);
  const [origenId, setOrigenId] = useState(solicitud?.sucursal_origen_id ?? origenInicial ?? origenes[0]?.id ?? 0);
  const [items, setItems] = useState<ItemEditor[]>(
    (solicitud?.detalles.map((d) => ({ producto_id: d.producto_id, cantidad: String(d.cantidad_solicitada) }))
      ?? itemsIniciales.map((item) => ({ producto_id: item.producto_id, cantidad: String(item.cantidad) })))
  );
  const [productoId, setProductoId] = useState(productos.find((p) => p.tipo === 'Producto' && p.estado === 'Activo')?.id ?? 0);
  const [cantidad, setCantidad] = useState('');
  const [observaciones, setObservaciones] = useState(solicitud?.observaciones ?? '');
  const [disponibles, setDisponibles] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);
  const { dialogRef } = useModalDialog(onClose, !busy);

  const productosFisicos = productos.filter((p) => p.tipo === 'Producto' && p.estado === 'Activo');
  const idsConsultados = useMemo(() => [...new Set([...items.map((item) => item.producto_id), productoId].filter(Boolean))], [items, productoId]);

  useEffect(() => {
    let active = true;
    if (!origenId || idsConsultados.length === 0) { setDisponibles({}); return; }
    Promise.all(idsConsultados.map(async (id) => {
      const stock = await StorageManager.getDisponibilidadSucursales(id);
      return [id, stock.find((row) => row.sucursal_id === origenId)?.disponible ?? 0] as const;
    })).then((rows) => { if (active) setDisponibles(Object.fromEntries(rows)); }).catch(() => { if (active) setDisponibles({}); });
    return () => { active = false; };
  }, [idsConsultados, origenId]);

  const agregar = () => {
    const cantidadNumerica = Number(cantidad);
    if (!productoId || !Number.isSafeInteger(cantidadNumerica) || cantidadNumerica <= 0 || cantidadNumerica > 1_000_000) {
      setError('Escribe una cantidad entera mayor que cero.');
      return;
    }
    setItems((actual) => {
      const existe = actual.some((item) => item.producto_id === productoId);
      return existe
        ? actual.map((item) => item.producto_id === productoId ? { ...item, cantidad: String(Number(item.cantidad) + cantidadNumerica) } : item)
        : [...actual, { producto_id: productoId, cantidad: String(cantidadNumerica) }];
    });
    setCantidad('');
    setError(null);
  };

  const guardar = async (enviar: boolean) => {
    if (!origenId) { setError('Selecciona la sucursal que surtirá la mercancía.'); return; }
    if (items.length === 0) { setError('Agrega al menos un producto a la solicitud.'); return; }
    if (items.some((item) => !Number.isSafeInteger(Number(item.cantidad)) || Number(item.cantidad) <= 0 || Number(item.cantidad) > 1_000_000)) { setError('Todas las cantidades deben ser enteros mayores que cero.'); return; }
    if (observaciones.trim().length > 1000) { setError('Las observaciones no pueden exceder 1000 caracteres.'); return; }
    setError(null);
    await onSave({ sucursalOrigenId: origenId, items: items.map((item) => ({ ...item, cantidad: Number(item.cantidad) })), observaciones: observaciones.trim() || undefined, enviar });
  };

  return (
    <div className="fixed inset-0 z-[75] flex items-start justify-center overflow-y-auto bg-black/45 p-3 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="solicitud-mercancia-title" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <div ref={dialogRef} className="my-3 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl sm:my-8 sm:max-h-[calc(100dvh-4rem)]">
        <div className="flex shrink-0 items-start gap-3 border-b border-gray-100 bg-gray-50 px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Boxes className="h-5 w-5" /></div>
          <div className="min-w-0 flex-1"><h2 id="solicitud-mercancia-title" className="text-lg font-bold text-txt-primary">{solicitud ? `Editar borrador #${solicitud.id}` : 'Nueva solicitud de mercancía'}</h2><p className="mt-1 text-xs text-txt-secondary">Prepara varios productos como un documento interno antes de enviarlo.</p></div>
          <button type="button" disabled={busy} onClick={onClose} className="rounded-xl p-2 text-txt-secondary hover:bg-gray-200" aria-label="Cerrar"><X className="h-5 w-5" /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {error && <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700"><AlertTriangle className="h-4 w-4 shrink-0" />{error}</div>}

          <label className="block space-y-1.5"><span className="text-[11px] font-bold uppercase tracking-wide text-txt-secondary">Sucursal que surtirá</span><select value={origenId} onChange={(e) => setOrigenId(Number(e.target.value))} className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-semibold outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"><option value={0}>Seleccionar sucursal…</option>{origenes.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></label>

          <section className="rounded-2xl border border-gray-200 bg-gray-50/60 p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_110px_auto] sm:items-end">
              <label className="space-y-1.5"><span className="text-[11px] font-bold uppercase tracking-wide text-txt-secondary">Producto</span><SearchSelect ariaLabel="Producto para agregar a la solicitud" value={productoId ? String(productoId) : ''} onChange={(value) => setProductoId(Number(value) || 0)} placeholder="Buscar producto…" options={productosFisicos.map((p) => ({ value: String(p.id), label: `${p.codigo} · ${p.nombre}`, description: `${disponibles[p.id] ?? '—'} disponibles en origen`, searchText: `${p.codigo} ${p.nombre} ${p.categoria || ''}` }))} /></label>
              <label className="space-y-1.5"><span className="text-[11px] font-bold uppercase tracking-wide text-txt-secondary">Cantidad</span><input type="number" min={1} max={1000000} step={1} value={cantidad} placeholder="Ej. 10" onChange={(e) => setCantidad(e.target.value)} className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm font-bold outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" /></label>
              <button type="button" onClick={agregar} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white hover:bg-primary-dark"><Plus className="h-4 w-4" />Agregar</button>
            </div>
            {origenId > 0 && productoId > 0 && <p className="mt-2 text-[11px] text-txt-secondary">Disponibilidad estimada en origen: <span className="font-bold text-txt-primary">{disponibles[productoId] ?? 'consultando…'}</span>. La sucursal podrá aprobar una cantidad menor.</p>}
          </section>

          <section><div className="mb-2 flex items-center justify-between"><h3 className="text-sm font-bold text-txt-primary">Artículos solicitados</h3><span className="text-xs font-semibold text-txt-secondary">{items.length} producto{items.length === 1 ? '' : 's'}</span></div>
            <div className="space-y-2">{items.length === 0 && <div className="rounded-2xl border border-dashed border-gray-200 px-4 py-8 text-center text-xs text-txt-secondary">Agrega los productos que necesita esta sucursal.</div>}{items.map((item) => { const producto = productos.find((p) => p.id === item.producto_id); const disponible = disponibles[item.producto_id]; return <div key={item.producto_id} className="grid grid-cols-[1fr_90px_36px] items-center gap-3 rounded-2xl border border-gray-100 px-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-bold text-txt-primary">{producto?.nombre ?? `Producto #${item.producto_id}`}</p><p className={`mt-0.5 text-[11px] ${disponible != null && Number(item.cantidad) > disponible ? 'font-semibold text-amber-600' : 'text-txt-secondary'}`}>{disponible == null ? 'Consultando disponibilidad…' : `${disponible} disponibles en origen`}</p></div><input type="number" min={1} max={1000000} step={1} value={item.cantidad} placeholder="Cantidad" aria-label={`Cantidad de ${producto?.nombre ?? 'producto'}`} onChange={(e) => setItems((actual) => actual.map((x) => x.producto_id === item.producto_id ? { ...x, cantidad: e.target.value } : x))} className="h-10 rounded-xl border border-gray-200 px-2 text-right text-sm font-bold outline-none focus:border-primary" /><button type="button" onClick={() => setItems((actual) => actual.filter((x) => x.producto_id !== item.producto_id))} className="flex h-9 w-9 items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50" aria-label={`Quitar ${producto?.nombre ?? 'producto'}`}><Trash2 className="h-4 w-4" /></button></div>; })}</div>
          </section>

          <label className="block space-y-1.5"><span className="text-[11px] font-bold uppercase tracking-wide text-txt-secondary">Observaciones <span className="font-normal normal-case">(opcional)</span></span><textarea value={observaciones} maxLength={1000} onChange={(e) => setObservaciones(e.target.value)} rows={3} placeholder="Prioridad, referencia interna o instrucciones para preparar la mercancía…" className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" /><span className="block text-right text-[11px] text-txt-secondary">{observaciones.length}/1000</span></label>
        </div>

        <div className="grid shrink-0 gap-2 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:grid-cols-[1fr_auto_auto] sm:px-6"><button type="button" disabled={busy} onClick={onClose} className="h-10 rounded-xl border border-gray-200 bg-white px-4 text-sm font-bold text-txt-secondary hover:bg-gray-50">Cancelar</button><button type="button" disabled={busy || items.length === 0} onClick={() => void guardar(false)} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-white px-4 text-sm font-bold text-primary hover:bg-primary/5 disabled:opacity-50"><Save className="h-4 w-4" />Guardar borrador</button><button type="button" disabled={busy || items.length === 0} onClick={() => void guardar(true)} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50"><Send className="h-4 w-4" />Enviar solicitud</button></div>
      </div>
    </div>
  );
}
