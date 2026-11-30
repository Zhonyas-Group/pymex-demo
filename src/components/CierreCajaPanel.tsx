import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, CheckCircle2, History, LoaderCircle, RefreshCw, Scale, WalletCards } from 'lucide-react';
import { StorageManager } from '../data';
import type { CierreCaja, PerfilUsuario, TipoMovimientoCaja } from '../types';
import { fechaLocalISO, parsearFechaLocal } from '../utils/fecha';
import { formatearMoneda } from '../utils/moneda';
import { useConfirm } from './ConfirmDialog';
import BadgeEstado from './BadgeEstado';
import { useModalDialog } from '../hooks/useModalDialog';

interface Props {
  perfil: PerfilUsuario;
  puede: (permiso: string) => boolean;
}

const montoValido = (valor: string) => Number.isFinite(Number(valor)) && Number(valor) >= 0;
const normalizarMonto = (valor: string) => valor.replace(/^0+(?=\d)/, '');

export default function CierreCajaPanel({ perfil, puede }: Props) {
  const { confirm, confirmDialog } = useConfirm();
  const hoy = useMemo(fechaLocalISO, []);
  const desde = useMemo(() => {
    const fecha = parsearFechaLocal(hoy);
    fecha.setDate(fecha.getDate() - 30);
    return fechaLocalISO(fecha);
  }, [hoy]);
  const esDueno = perfil.rol === 'dueño';
  const puedeVer = ['caja.ver','caja.abrir','caja.cerrar','caja.aportes','caja.retiros'].some(puede);
  const puedeAportar = puede('caja.aportes');
  const puedeRetirar = puede('caja.retiros');
  const [cierres, setCierres] = useState<CierreCaja[]>([]);
  const [saldoSugerido, setSaldoSugerido] = useState(0);
  const [fechaAnterior, setFechaAnterior] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const [saldoInicial, setSaldoInicial] = useState('');
  const [observacionesApertura, setObservacionesApertura] = useState('');
  const [tipoMovimiento, setTipoMovimiento] = useState<TipoMovimientoCaja>(
    () => puede('caja.aportes') ? 'Aporte' : 'Retiro'
  );
  const [montoMovimiento, setMontoMovimiento] = useState('');
  const [conceptoMovimiento, setConceptoMovimiento] = useState('');
  const [efectivoContado, setEfectivoContado] = useState('');
  const [retiroCierre, setRetiroCierre] = useState('0');
  const [observacionesCierre, setObservacionesCierre] = useState('');
  const [corrigiendo, setCorrigiendo] = useState<CierreCaja | null>(null);
  const cerrarCorreccion = useCallback(() => setCorrigiendo(null), []);
  const { dialogRef: refCorreccion } = useModalDialog<HTMLDivElement>(cerrarCorreccion, Boolean(corrigiendo));
  const [correccionInicial, setCorreccionInicial] = useState('');
  const [correccionContado, setCorreccionContado] = useState('');
  const [correccionRetiro, setCorreccionRetiro] = useState('0');
  const [correccionMotivo, setCorreccionMotivo] = useState('');

  const cajaHoy = cierres.find((cierre) => cierre.fecha === hoy) ?? null;

  const cargar = useCallback(async () => {
    if (!puedeVer) return;
    setCargando(true); setError(null);
    try {
      const lista = await StorageManager.getCierresCaja(desde, hoy);
      setCierres(lista);
      if (!lista.some((cierre) => cierre.fecha === hoy) && puede('caja.abrir')) {
        const sugerencia = await StorageManager.getAperturaCajaSugerida(hoy);
        setSaldoSugerido(sugerencia.saldo_sugerido);
        setFechaAnterior(sugerencia.fecha_anterior);
        setSaldoInicial(String(sugerencia.saldo_sugerido));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el cierre de caja.');
    } finally {
      setCargando(false);
    }
  }, [desde, hoy, puede, puedeVer, perfil.sucursalActivaId]);

  useEffect(() => { void cargar(); }, [cargar]);

  const ejecutar = async (accion: () => Promise<void>, exito: string) => {
    setProcesando(true); setError(null); setMensaje(null);
    try {
      await accion();
      setMensaje(exito);
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar la operación de caja.');
    } finally {
      setProcesando(false);
    }
  };

  const abrirCaja = (event: React.FormEvent) => {
    event.preventDefault();
    if (!montoValido(saldoInicial)) { setError('Indica un efectivo inicial válido.'); return; }
    void ejecutar(async () => {
      await StorageManager.abrirCaja({ fecha: hoy, saldoInicial: Number(saldoInicial), observaciones: observacionesApertura.trim() || undefined });
      setObservacionesApertura('');
    }, 'Caja abierta correctamente.');
  };

  const registrarMovimiento = (event: React.FormEvent) => {
    event.preventDefault();
    if (!cajaHoy || !montoValido(montoMovimiento) || Number(montoMovimiento) <= 0 || conceptoMovimiento.trim().length < 3) {
      setError('Indica un monto mayor que cero y un concepto válido.'); return;
    }
    void ejecutar(async () => {
      await StorageManager.registrarMovimientoCaja(cajaHoy.id, { tipo: tipoMovimiento, monto: Number(montoMovimiento), concepto: conceptoMovimiento.trim() });
      setMontoMovimiento(''); setConceptoMovimiento('');
    }, `${tipoMovimiento} registrado correctamente.`);
  };

  const cerrarCaja = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!cajaHoy || !montoValido(efectivoContado) || !montoValido(retiroCierre) || Number(retiroCierre) > Number(efectivoContado)) {
      setError('Revisa el efectivo contado y el retiro del dueño.'); return;
    }
    const aceptado = await confirm({
      title: 'Cerrar caja del día',
      message: <>Se guardará el conteo de <strong>{formatearMoneda(Number(efectivoContado))}</strong>. El cierre no podrá cambiarse salvo corrección auditada del dueño.</>,
      confirmLabel: 'Cerrar caja',
    });
    if (!aceptado) return;
    void ejecutar(async () => {
      await StorageManager.cerrarCaja(cajaHoy.id, { efectivoContado: Number(efectivoContado), retiroDueno: esDueno ? Number(retiroCierre) : 0, observaciones: observacionesCierre.trim() || undefined });
      setEfectivoContado(''); setRetiroCierre('0'); setObservacionesCierre('');
    }, 'Caja cerrada correctamente.');
  };

  const abrirCorreccion = (cierre: CierreCaja) => {
    setCorrigiendo(cierre);
    setCorreccionInicial(String(cierre.saldo_inicial_contado));
    setCorreccionContado(String(cierre.efectivo_contado_cierre ?? 0));
    setCorreccionRetiro(String(cierre.retiro_cierre));
    setCorreccionMotivo(''); setError(null);
  };

  const corregir = (event: React.FormEvent) => {
    event.preventDefault();
    if (!corrigiendo || !montoValido(correccionInicial) || !montoValido(correccionContado) || !montoValido(correccionRetiro) || Number(correccionRetiro) > Number(correccionContado) || correccionMotivo.trim().length < 5) {
      setError('Completa los montos y explica el motivo de la corrección.'); return;
    }
    void ejecutar(async () => {
      await StorageManager.corregirCierreCaja(corrigiendo.id, {
        saldoInicial: Number(correccionInicial), efectivoContado: Number(correccionContado),
        retiroDueno: Number(correccionRetiro), motivo: correccionMotivo.trim(),
      });
      setCorrigiendo(null);
    }, 'Cierre corregido y auditado.');
  };

  if (!puedeVer) return null;

  const tonoDiferencia = (valor: number) => valor === 0 ? 'text-emerald-700' : valor > 0 ? 'text-sky-700' : 'text-rose-700';

  return <>
    <section className="overflow-hidden rounded-[2rem] border border-gray-200 bg-white/95 shadow-[0_10px_30px_rgba(114,64,128,0.05)]">
      <div className="flex flex-col gap-3 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-primary/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div><div className="flex items-center gap-2"><WalletCards className="h-5 w-5 text-emerald-700" /><h2 className="text-lg font-extrabold text-txt-primary">Cierre de caja</h2></div><p className="mt-1 text-xs text-txt-secondary">Control diario del efectivo físico de la sucursal activa.</p></div>
        <div className="flex items-center gap-2"><span className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase ${cajaHoy?.estado === 'Abierta' ? 'bg-amber-100 text-amber-800' : cajaHoy?.estado === 'Cerrada' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>{cajaHoy ? `Caja ${cajaHoy.estado.toLowerCase()}` : 'Sin apertura hoy'}</span><button type="button" onClick={() => void cargar()} disabled={cargando} aria-label="Actualizar caja" className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-txt-secondary hover:text-primary"><RefreshCw className={`h-4 w-4 ${cargando ? 'animate-spin' : ''}`} /></button></div>
      </div>

      {error && <div className="m-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"><AlertTriangle className="h-4 w-4 shrink-0" />{error}</div>}
      {mensaje && <div className="m-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700"><CheckCircle2 className="h-4 w-4 shrink-0" />{mensaje}</div>}

      {cargando ? <div className="flex min-h-52 items-center justify-center gap-2 text-sm text-txt-secondary"><LoaderCircle className="h-5 w-5 animate-spin text-primary" />Cargando caja…</div> : <div className="space-y-5 p-5 sm:p-6">
        {!cajaHoy && puede('caja.abrir') && <form onSubmit={abrirCaja} className="grid gap-4 rounded-2xl border border-gray-200 bg-gray-50/60 p-4 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
          <div><p className="text-xs font-bold text-txt-primary">Abrir caja de hoy</p><p className="mt-1 text-[11px] text-txt-secondary">{fechaAnterior ? `El cierre del ${fechaAnterior} dejó ${formatearMoneda(saldoSugerido)}.` : 'No existe un cierre anterior; verifica el efectivo inicial.'}</p></div>
          <label className="text-[11px] font-semibold text-txt-secondary">Efectivo contado al iniciar<input type="number" min="0" step="0.01" value={saldoInicial} onFocus={(e) => e.currentTarget.select()} onChange={(e) => setSaldoInicial(normalizarMonto(e.target.value))} className="mt-1 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-txt-primary outline-none focus:border-primary" /></label>
          <button disabled={procesando} className="h-10 rounded-xl bg-primary px-5 text-xs font-bold text-white disabled:opacity-50">Abrir caja</button>
          <label className="lg:col-span-3 text-[11px] font-semibold text-txt-secondary">Observaciones opcionales<input value={observacionesApertura} maxLength={500} onChange={(e) => setObservacionesApertura(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs outline-none focus:border-primary" /></label>
        </form>}

        {!cajaHoy && !puede('caja.abrir') && <div className="rounded-2xl border border-dashed border-gray-300 py-10 text-center text-xs text-txt-secondary">La caja de hoy aún no ha sido abierta por un usuario autorizado.</div>}

        {cajaHoy && <>
          {cajaHoy.requiere_revision && <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>Se registraron o modificaron operaciones en efectivo después del cierre. El dueño debe revisar y corregir este cierre.</span></div>}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-6">
            {[
              ['Inicial contado', cajaHoy.saldo_inicial_contado], ['Cobros efectivo', cajaHoy.cobros_efectivo],
              ['Gastos efectivo', -cajaHoy.gastos_efectivo], ['Aportes', cajaHoy.aportes],
              ['Retiros', -cajaHoy.retiros], ['Esperado', cajaHoy.efectivo_esperado_actual],
            ].map(([etiqueta, valor]) => <div key={String(etiqueta)} className="rounded-2xl border border-gray-100 p-3"><p className="text-[9px] font-bold uppercase tracking-wider text-txt-secondary">{etiqueta}</p><p className="mt-2 text-base font-extrabold text-txt-primary">{formatearMoneda(Number(valor))}</p></div>)}
          </div>

          {cajaHoy.estado === 'Abierta' && <div className="grid gap-4 xl:grid-cols-2">
            {(puedeAportar || puedeRetirar) && <form onSubmit={registrarMovimiento} className="rounded-2xl border border-gray-200 p-4"><div className="flex items-center gap-2"><ArrowUpCircle className="h-4 w-4 text-primary" /><h3 className="text-sm font-bold text-txt-primary">Aporte o retiro manual</h3></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-[11px] font-semibold text-txt-secondary">Tipo<select value={tipoMovimiento} onChange={(e) => setTipoMovimiento(e.target.value as TipoMovimientoCaja)} className="mt-1 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs font-bold">{puedeAportar && <option>Aporte</option>}{puedeRetirar && <option>Retiro</option>}</select></label><label className="text-[11px] font-semibold text-txt-secondary">Monto<input type="number" min="0.01" step="0.01" value={montoMovimiento} onChange={(e) => setMontoMovimiento(normalizarMonto(e.target.value))} className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 text-xs" /></label><label className="sm:col-span-2 text-[11px] font-semibold text-txt-secondary">Concepto<input value={conceptoMovimiento} maxLength={160} onChange={(e) => setConceptoMovimiento(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 text-xs" /></label></div><button disabled={procesando} className="mt-3 h-10 w-full rounded-xl border border-primary/20 bg-primary/5 text-xs font-bold text-primary disabled:opacity-50">Registrar movimiento</button></form>}
            {puede('caja.cerrar') && <form onSubmit={cerrarCaja} className="rounded-2xl border border-gray-200 p-4"><div className="flex items-center gap-2"><Scale className="h-4 w-4 text-emerald-700" /><h3 className="text-sm font-bold text-txt-primary">Cerrar caja</h3></div><p className="mt-1 text-[11px] text-txt-secondary">Cuenta el efectivo físico antes de cualquier retiro final del dueño.</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-[11px] font-semibold text-txt-secondary">Efectivo contado<input type="number" min="0" step="0.01" value={efectivoContado} onChange={(e) => setEfectivoContado(normalizarMonto(e.target.value))} className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 text-xs font-bold" /></label>{esDueno && <label className="text-[11px] font-semibold text-txt-secondary">Retiro del dueño<input type="number" min="0" step="0.01" value={retiroCierre} onFocus={(e) => e.currentTarget.select()} onChange={(e) => setRetiroCierre(normalizarMonto(e.target.value))} className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 text-xs" /></label>}<label className="sm:col-span-2 text-[11px] font-semibold text-txt-secondary">Observaciones<input value={observacionesCierre} maxLength={500} onChange={(e) => setObservacionesCierre(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3 text-xs" /></label></div><button disabled={procesando} className="mt-3 h-10 w-full rounded-xl bg-emerald-700 text-xs font-bold text-white disabled:opacity-50">Cerrar caja del día</button></form>}
          </div>}

          {cajaHoy.estado === 'Cerrada' && <div className="grid gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 sm:grid-cols-4"><div><p className="text-[9px] font-bold uppercase text-txt-secondary">Esperado al cierre</p><p className="mt-1 font-extrabold">{formatearMoneda(cajaHoy.efectivo_esperado_cierre ?? 0)}</p></div><div><p className="text-[9px] font-bold uppercase text-txt-secondary">Contado</p><p className="mt-1 font-extrabold">{formatearMoneda(cajaHoy.efectivo_contado_cierre ?? 0)}</p></div><div><p className="text-[9px] font-bold uppercase text-txt-secondary">Diferencia</p><p className={`mt-1 font-extrabold ${tonoDiferencia(cajaHoy.diferencia_cierre ?? 0)}`}>{formatearMoneda(cajaHoy.diferencia_cierre ?? 0)}</p></div><div><p className="text-[9px] font-bold uppercase text-txt-secondary">Dejado para mañana</p><p className="mt-1 font-extrabold text-emerald-700">{formatearMoneda(cajaHoy.saldo_final ?? 0)}</p></div></div>}

          {cajaHoy.movimientos.length > 0 && <div><h3 className="mb-2 text-xs font-bold text-txt-primary">Movimientos manuales de hoy</h3><div className="space-y-2">{cajaHoy.movimientos.map((mov) => <div key={mov.id} className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2 text-xs"><div className="flex items-center gap-2">{mov.tipo === 'Aporte' ? <ArrowUpCircle className="h-4 w-4 text-emerald-600" /> : <ArrowDownCircle className="h-4 w-4 text-rose-600" />}<span className="font-semibold">{mov.concepto}</span></div><span className={mov.tipo === 'Aporte' ? 'font-bold text-emerald-700' : 'font-bold text-rose-700'}>{mov.tipo === 'Aporte' ? '+' : '−'}{formatearMoneda(mov.monto)}</span></div>)}</div></div>}
        </>}

        <div className="overflow-hidden rounded-2xl border border-gray-200"><div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3"><History className="h-4 w-4 text-primary" /><div><h3 className="text-sm font-bold text-txt-primary">Historial de 30 días</h3><p className="text-[11px] text-txt-secondary">Un cierre por sucursal y día</p></div></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-txt-secondary"><tr><th className="px-3 py-2">Fecha</th><th className="px-3 py-2">Estado</th><th className="px-3 py-2 text-right">Inicial</th><th className="px-3 py-2 text-right">Esperado</th><th className="px-3 py-2 text-right">Contado</th><th className="px-3 py-2 text-right">Diferencia</th><th className="px-3 py-2 text-right">Saldo final</th><th className="px-3 py-2 text-right">Acción</th></tr></thead><tbody className="divide-y divide-gray-100">{cierres.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-txt-secondary">Todavía no existen registros de caja.</td></tr> : cierres.map((cierre) => <tr key={cierre.id} className={cierre.requiere_revision ? 'transition-colors bg-amber-50/60 hover:bg-amber-100/50' : 'transition-colors hover:bg-gray-50/50'}><td className="px-3 py-2.5 font-mono font-bold">{cierre.fecha}</td><td className="px-3 py-2.5"><BadgeEstado estadoValor={cierre.estado} mapeoColores={{'Abierta': { bg: 'bg-amber-50 text-amber-700 border-amber-200', text: 'text-amber-700' }, 'Cerrada': { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'text-emerald-700' }}} />{cierre.requiere_revision && <span className="ml-1.5 text-[11px] font-semibold text-amber-700">· Revisar</span>}</td><td className="px-3 py-2.5 text-right font-mono">{formatearMoneda(cierre.saldo_inicial_contado)}</td><td className="px-3 py-2.5 text-right font-mono">{cierre.estado === 'Cerrada' ? formatearMoneda(cierre.efectivo_esperado_cierre ?? 0) : '—'}</td><td className="px-3 py-2.5 text-right font-mono">{cierre.estado === 'Cerrada' ? formatearMoneda(cierre.efectivo_contado_cierre ?? 0) : '—'}</td><td className={`px-3 py-2.5 text-right font-mono ${tonoDiferencia(cierre.diferencia_cierre ?? 0)}`}>{cierre.estado === 'Cerrada' ? formatearMoneda(cierre.diferencia_cierre ?? 0) : '—'}</td><td className="px-3 py-2.5 text-right font-mono font-bold">{cierre.estado === 'Cerrada' ? formatearMoneda(cierre.saldo_final ?? 0) : '—'}</td><td className="px-3 py-2.5 text-right">{esDueno && cierre.estado === 'Cerrada' ? <button type="button" onClick={() => abrirCorreccion(cierre)} className="font-bold text-primary hover:underline">Corregir</button> : '—'}</td></tr>)}</tbody></table></div></div>
      </div>}
    </section>

    {corrigiendo && <div ref={refCorreccion} className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4" role="dialog" aria-modal="true" aria-label="Corregir cierre de caja"><form onSubmit={corregir} className="my-3 max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:my-0 sm:max-h-[calc(100dvh-2rem)]"><h2 className="text-lg font-extrabold text-txt-primary">Corregir cierre del {corrigiendo.fecha}</h2><p className="mt-1 text-xs text-amber-700">La corrección quedará registrada en auditoría y no eliminará el cierre original del historial.</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-[11px] font-semibold text-txt-secondary">Saldo inicial contado<input type="number" min="0" step="0.01" value={correccionInicial} onChange={(e) => setCorreccionInicial(normalizarMonto(e.target.value))} className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3" /></label><label className="text-[11px] font-semibold text-txt-secondary">Efectivo contado al cierre<input type="number" min="0" step="0.01" value={correccionContado} onChange={(e) => setCorreccionContado(normalizarMonto(e.target.value))} className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3" /></label><label className="text-[11px] font-semibold text-txt-secondary">Retiro del dueño<input type="number" min="0" step="0.01" value={correccionRetiro} onChange={(e) => setCorreccionRetiro(normalizarMonto(e.target.value))} className="mt-1 h-10 w-full rounded-xl border border-gray-200 px-3" /></label><label className="sm:col-span-2 text-[11px] font-semibold text-txt-secondary">Motivo obligatorio<textarea value={correccionMotivo} maxLength={300} onChange={(e) => setCorreccionMotivo(e.target.value)} className="mt-1 min-h-20 w-full rounded-xl border border-gray-200 p-3 text-xs" /></label></div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setCorrigiendo(null)} className="h-10 rounded-xl border border-gray-200 px-4 text-xs font-bold">Cancelar</button><button disabled={procesando} className="h-10 rounded-xl bg-primary px-4 text-xs font-bold text-white disabled:opacity-50">Guardar corrección</button></div></form></div>}
    {confirmDialog}
  </>;
}
