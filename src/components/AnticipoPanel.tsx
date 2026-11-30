import React, { useMemo, useState } from 'react';
import { AlertTriangle, Banknote, Ban, CheckCircle2 } from 'lucide-react';
import { Anticipo, Factura, MetodoPago } from '../types';
import { StorageManager } from '../data';
import { formatearMoneda } from '../utils/moneda';
import { fechaLocalISO } from '../utils/fecha';

interface AnticipoPanelProps {
  anticipos: Anticipo[];
  clienteId?: number | null;
  cotizacionId?: number;
  citaId?: number;
  facturas?: Factura[];
  puede: (permiso: string) => boolean;
  onRefreshData: () => void;
  registroHabilitado?: boolean;
  motivoBloqueo?: string;
  montoMaximo?: number;
}

const metodos: MetodoPago[] = ['Efectivo', 'Transferencia', 'Tarjeta', 'Otro'];

export default function AnticipoPanel({ anticipos, clienteId, cotizacionId, citaId, facturas = [], puede, onRefreshData, registroHabilitado = true, motivoBloqueo, montoMaximo }: AnticipoPanelProps) {
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(fechaLocalISO);
  const [metodo, setMetodo] = useState<MetodoPago>('Efectivo');
  const [referencia, setReferencia] = useState('');
  const [descripcionMetodo, setDescripcionMetodo] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [facturaId, setFacturaId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const relacionados = useMemo(() => anticipos
    .filter(a => cotizacionId ? a.cotizacion_id === cotizacionId : a.cita_id === citaId)
    .sort((a, b) => b.id - a.id), [anticipos, cotizacionId, citaId]);
  const pendientes = facturas.filter(f => f.cliente_id === clienteId && f.estado === 'Emitida' && (f.saldo_pendiente ?? f.total) > 0);

  const registrar = async () => {
    setError(null);
    const valor = Number(monto);
    if (!clienteId) return setError('Asigna un cliente antes de registrar un anticipo.');
    if (!Number.isFinite(valor) || valor <= 0) return setError('Ingresa un monto mayor que cero.');
    if (typeof montoMaximo === 'number' && valor > montoMaximo) return setError(`El anticipo no puede superar el saldo de ${formatearMoneda(montoMaximo)}.`);
    if (!fecha || fecha > fechaLocalISO()) return setError('Selecciona una fecha válida que no sea futura.');
    if ((metodo === 'Transferencia' || metodo === 'Tarjeta') && !referencia.trim()) return setError('La referencia es obligatoria para este método.');
    if (metodo === 'Otro' && !descripcionMetodo.trim()) return setError('Describe el método de cobro.');
    setBusy(true);
    const result = await StorageManager.registrarAnticipo({
      cotizacionId, citaId, fecha, monto: valor, metodoPago: metodo,
      referencia: referencia.trim() || undefined,
      descripcionMetodo: descripcionMetodo.trim() || undefined,
      observaciones: observaciones.trim() || undefined,
    });
    setBusy(false);
    if (result.error) return setError(result.error);
    setMonto(''); setReferencia(''); setDescripcionMetodo(''); setObservaciones('');
    onRefreshData();
  };

  const anular = async (anticipo: Anticipo) => {
    const motivo = window.prompt(`Motivo para anular el anticipo ${anticipo.numero_recibo}:`);
    if (!motivo?.trim()) return;
    setBusy(true); setError(null);
    const result = await StorageManager.anularAnticipo(anticipo.id, motivo.trim());
    setBusy(false);
    if (result.error) setError(result.error); else onRefreshData();
  };

  const aplicar = async (anticipo: Anticipo) => {
    const destino = Number(facturaId);
    if (!destino) return setError('Selecciona la factura donde se aplicará el anticipo.');
    setBusy(true); setError(null);
    const result = await StorageManager.aplicarAnticipo(anticipo.id, destino);
    setBusy(false);
    if (result.error) setError(result.error); else { setFacturaId(''); onRefreshData(); }
  };

  if (!puede('anticipos.ver')) return null;
  return (
    <section className="space-y-3 rounded-xl border border-sky-100 bg-sky-50/40 p-4">
      <div>
        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary"><Banknote className="h-4 w-4" /> Anticipos</h3>
        <p className="mt-1 text-[11px] text-txt-secondary">El cobro queda registrado una sola vez y conserva su aplicación a facturas.</p>
      </div>
      {relacionados.length > 0 && (
        <ul className="space-y-2">
          {relacionados.map(a => (
            <li key={a.id} className="rounded-lg border border-sky-100 bg-white p-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={`font-bold ${a.estado === 'Anulado' ? 'text-txt-secondary line-through' : 'text-txt-primary'}`}>{a.numero_recibo} · {formatearMoneda(a.monto)}</p>
                  <p className="text-txt-secondary">{a.fecha} · {a.metodo_pago}{a.referencia ? ` · Ref. ${a.referencia}` : ''}</p>
                  {a.estado === 'Activo' && <p className="mt-1">Aplicado: {formatearMoneda(a.monto_aplicado)} · Disponible: {formatearMoneda(a.monto_disponible)}</p>}
                  {a.motivo_anulacion && <p className="mt-1 text-danger">Motivo: {a.motivo_anulacion}</p>}
                </div>
                {puede('anticipos.anular') && a.estado === 'Activo' && a.monto_aplicado === 0 && <button type="button" disabled={busy} onClick={() => anular(a)} className="rounded p-1.5 text-danger hover:bg-rose-50" aria-label="Anular anticipo"><Ban className="h-4 w-4" /></button>}
              </div>
              {citaId && puede('anticipos.aplicar') && a.estado === 'Activo' && a.monto_disponible > 0 && pendientes.length > 0 && (
                <div className="mt-2 flex gap-2">
                  <select value={facturaId} onChange={e => setFacturaId(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-gray-200 px-2 py-1.5">
                    <option value="">Aplicar a factura…</option>
                    {pendientes.map(f => <option key={f.id} value={f.id}>{f.numero_factura} · saldo {formatearMoneda(f.saldo_pendiente ?? f.total)}</option>)}
                  </select>
                  <button type="button" disabled={busy} onClick={() => aplicar(a)} className="rounded-lg bg-primary px-3 font-semibold text-white"><CheckCircle2 className="h-4 w-4" /></button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="flex gap-1.5 rounded-lg bg-rose-50 p-2 text-xs text-danger"><AlertTriangle className="h-4 w-4 shrink-0" /> {error}</p>}
      {puede('anticipos.registrar') && !registroHabilitado && motivoBloqueo && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs font-medium text-amber-800">{motivoBloqueo}</p>
      )}
      {puede('anticipos.registrar') && registroHabilitado && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" onKeyDown={e => {
          if (e.key === 'Enter') { e.preventDefault(); void registrar(); }
        }}>
          <input aria-label="Monto del anticipo" value={monto} onChange={e => /^\d*\.?\d*$/.test(e.target.value) && setMonto(e.target.value)} inputMode="decimal" placeholder="Monto RD$" className="rounded-lg border border-gray-200 px-3 py-2 text-xs" />
          <input aria-label="Fecha del anticipo" type="date" max={fechaLocalISO()} value={fecha} onChange={e => setFecha(e.target.value)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs" />
          <select aria-label="Método del anticipo" value={metodo} onChange={e => setMetodo(e.target.value as MetodoPago)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs">{metodos.map(m => <option key={m}>{m}</option>)}</select>
          {(metodo === 'Transferencia' || metodo === 'Tarjeta') && <input aria-label="Referencia del anticipo" value={referencia} onChange={e => setReferencia(e.target.value)} placeholder="Referencia *" className="rounded-lg border border-gray-200 px-3 py-2 text-xs" />}
          {metodo === 'Otro' && <input aria-label="Descripción del método" value={descripcionMetodo} onChange={e => setDescripcionMetodo(e.target.value)} placeholder="Método utilizado *" className="rounded-lg border border-gray-200 px-3 py-2 text-xs" />}
          <input aria-label="Observaciones del anticipo" value={observaciones} onChange={e => setObservaciones(e.target.value)} placeholder="Observaciones (opcional)" className="rounded-lg border border-gray-200 px-3 py-2 text-xs" />
          <button type="button" disabled={busy} onClick={registrar} className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white disabled:opacity-60">{busy ? 'Procesando…' : 'Registrar anticipo'}</button>
          {typeof montoMaximo === 'number' && <p className="text-[11px] text-txt-secondary sm:col-span-2">Máximo disponible para anticipar: {formatearMoneda(montoMaximo)}</p>}
        </div>
      )}
    </section>
  );
}
