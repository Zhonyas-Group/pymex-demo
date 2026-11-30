import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileKey2, Headphones, LoaderCircle, Plus, XCircle } from 'lucide-react';
import { StorageManager } from '../data';
import type { Cliente, EstadoSolicitudDatos, SolicitudDatos, SoporteAcceso, TipoSolicitudDatos } from '../types';
import { useModalDialog } from '../hooks/useModalDialog';

interface Props {
  empresaId: number;
  empresaNombre: string;
  clientes?: Cliente[];
  esSuperAdmin?: boolean;
  /** true si el usuario es dueño de esta empresa. Los botones de export sólo
   *  se muestran a dueños o super-admins con sesión de soporte activa —
   *  el SQL `exportar_datos_empresa()` rechaza a cualquier otro llamante,
   *  así que este prop es sólo cosmético (evita mostrar un botón que fallaría). */
  esDueno?: boolean;
}

const estados: EstadoSolicitudDatos[] = ['Recibida', 'En revisión', 'Completada', 'Rechazada'];

export default function PrivacidadSoportePanel({ empresaId, empresaNombre, clientes = [], esSuperAdmin = false, esDueno = false }: Props) {
  const [accesos, setAccesos] = useState<SoporteAcceso[]>([]);
  const [solicitudes, setSolicitudes] = useState<SolicitudDatos[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [motivo, setMotivo] = useState('');
  const [duracion, setDuracion] = useState(2);
  const [tipo, setTipo] = useState<TipoSolicitudDatos>('Entrega');
  const [clienteId, setClienteId] = useState<number | ''>('');
  const [nombre, setNombre] = useState('');
  const [contacto, setContacto] = useState('');
  const [detalle, setDetalle] = useState('');
  const [editando, setEditando] = useState<SolicitudDatos | null>(null);
  const [estadoEdit, setEstadoEdit] = useState<EstadoSolicitudDatos>('En revisión');
  const [resolucion, setResolucion] = useState('');
  const cerrarResolucion = () => { if (!procesando) setEditando(null); };
  const { dialogRef: resolucionDialogRef } = useModalDialog<HTMLFormElement>(cerrarResolucion, Boolean(editando), !procesando);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [nuevasSolicitudes, nuevosAccesos] = await Promise.all([
        StorageManager.getSolicitudesDatos(empresaId),
        esSuperAdmin ? StorageManager.getSoporteAccesos(empresaId) : Promise.resolve([]),
      ]);
      setSolicitudes(nuevasSolicitudes);
      setAccesos(nuevosAccesos);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar privacidad y soporte.');
    } finally {
      setCargando(false);
    }
  }, [empresaId, esSuperAdmin]);

  useEffect(() => { cargar(); }, [cargar]);

  const accesoActivo = useMemo(() => accesos.find(a => a.estado === 'Activo' && !a.cerrado_en && new Date(a.expira_en).getTime() > Date.now()) ?? null, [accesos]);

  const abrirSoporte = async (event: React.FormEvent) => {
    event.preventDefault();
    setProcesando(true); setError(null); setMensaje(null);
    try {
      await StorageManager.abrirSoporte(empresaId, motivo, duracion);
      setMotivo('');
      setMensaje('Sesión auditada de soporte abierta.');
      await cargar();
    } catch (err) { setError(err instanceof Error ? err.message : 'No se pudo abrir soporte.'); }
    finally { setProcesando(false); }
  };

  const cerrarSoporte = async () => {
    if (!accesoActivo) return;
    setProcesando(true); setError(null);
    try { await StorageManager.cerrarSoporte(accesoActivo.id); await cargar(); }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo cerrar soporte.'); }
    finally { setProcesando(false); }
  };

  const exportar = async (idCliente?: number | null) => {
    setProcesando(true); setError(null); setMensaje(null);
    try {
      await StorageManager.descargarExportacionEmpresa(empresaId, { clienteId: idCliente, accesoId: esSuperAdmin ? accesoActivo?.id : null });
      setMensaje('Archivo de Excel generado y registrado en auditoría.');
    } catch (err) { setError(err instanceof Error ? err.message : 'No se pudo exportar.'); }
    finally { setProcesando(false); }
  };

  const crearSolicitud = async (event: React.FormEvent) => {
    event.preventDefault();
    setProcesando(true); setError(null); setMensaje(null);
    try {
      await StorageManager.crearSolicitudDatos({ empresaId, clienteId: clienteId || null, tipo, solicitanteNombre: nombre, solicitanteContacto: contacto, detalle });
      setNombre(''); setContacto(''); setDetalle(''); setClienteId('');
      setMensaje('Solicitud registrada correctamente.');
      await cargar();
    } catch (err) { setError(err instanceof Error ? err.message : 'No se pudo registrar la solicitud.'); }
    finally { setProcesando(false); }
  };

  const guardarResolucion = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editando) return;
    setProcesando(true); setError(null);
    try { await StorageManager.actualizarSolicitudDatos(editando.id, estadoEdit, resolucion); setEditando(null); await cargar(); }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo actualizar la solicitud.'); }
    finally { setProcesando(false); }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6" aria-labelledby={`privacidad-${empresaId}`}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><FileKey2 className="h-5 w-5" /></span>
        <div><h2 id={`privacidad-${empresaId}`} className="text-base font-bold text-txt-primary">Exportación de datos y soporte</h2><p className="mt-1 text-xs text-txt-secondary">Descarga la información de {empresaNombre} en Excel y administra solicitudes de datos.</p></div>
      </div>
      {error && <p className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"><AlertTriangle className="h-4 w-4 shrink-0" />{error}</p>}
      {mensaje && <p className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />{mensaje}</p>}

      {esSuperAdmin && (
        <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-txt-primary"><Headphones className="h-4 w-4 text-primary" />Sesión auditada de soporte</h3>
          {accesoActivo ? (
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-blue-900">Activa hasta {new Date(accesoActivo.expira_en).toLocaleString('es-DO')}. Motivo: {accesoActivo.motivo}</p><button type="button" onClick={cerrarSoporte} disabled={procesando} className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-800">Cerrar soporte</button></div>
          ) : (
            <form onSubmit={abrirSoporte} className="mt-3 grid gap-2 sm:grid-cols-[1fr_100px_auto]">
              <input value={motivo} onChange={e => setMotivo(e.target.value)} minLength={10} maxLength={500} required placeholder="Motivo del acceso…" className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm" />
              <input type="number" value={duracion} onChange={e => setDuracion(Number(e.target.value))} min={1} max={72} required aria-label="Duración en horas" className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm" />
              <button type="submit" disabled={procesando} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white">Abrir acceso</button>
            </form>
          )}
        </div>
      )}

      {(esDueno || esSuperAdmin) && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => exportar()} disabled={procesando || (esSuperAdmin && !accesoActivo)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"><Download className="h-4 w-4" />Exportar empresa a Excel</button>
          {clienteId !== '' && <button type="button" onClick={() => exportar(Number(clienteId))} disabled={procesando || (esSuperAdmin && !accesoActivo)} className="inline-flex items-center gap-2 rounded-lg border border-primary/30 px-4 py-2.5 text-xs font-semibold text-primary disabled:opacity-50"><Download className="h-4 w-4" />Exportar cliente a Excel</button>}
        </div>
      )}

      <form onSubmit={crearSolicitud} className="grid gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-4 md:grid-cols-2">
        <h3 className="md:col-span-2 text-sm font-bold text-txt-primary">Registrar solicitud de datos</h3>
        <select value={tipo} onChange={e => setTipo(e.target.value as TipoSolicitudDatos)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"><option>Entrega</option><option>Corrección</option><option>Eliminación</option></select>
        <select value={clienteId} onChange={e => setClienteId(e.target.value ? Number(e.target.value) : '')} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"><option value="">Cliente no vinculado</option>{clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
        <input value={nombre} onChange={e => setNombre(e.target.value)} minLength={2} maxLength={160} required placeholder="Nombre del solicitante" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm" />
        <input value={contacto} onChange={e => setContacto(e.target.value)} minLength={3} maxLength={254} required placeholder="Correo o teléfono" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm" />
        <textarea value={detalle} onChange={e => setDetalle(e.target.value)} minLength={10} maxLength={1000} required placeholder="Describe lo solicitado…" className="min-h-24 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm md:col-span-2" />
        <button type="submit" disabled={procesando} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white md:col-span-2"><Plus className="h-4 w-4" />Registrar solicitud</button>
      </form>

      <div className="space-y-2">
        <h3 className="text-sm font-bold text-txt-primary">Historial de solicitudes</h3>
        {cargando ? <p className="flex items-center gap-2 text-xs text-txt-secondary"><LoaderCircle className="h-4 w-4 animate-spin" />Cargando…</p> : solicitudes.length === 0 ? <p className="text-xs text-txt-secondary">No hay solicitudes registradas.</p> : solicitudes.map(s => (
          <button key={s.id} type="button" onClick={() => { setEditando(s); setEstadoEdit(s.estado === 'Recibida' ? 'En revisión' : s.estado); setResolucion(s.resolucion ?? ''); }} className="block w-full rounded-xl border border-gray-100 p-3 text-left hover:border-primary/20 hover:bg-primary/5">
            <span className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-bold text-txt-primary">#{s.id} · {s.tipo} · {s.solicitante_nombre}</span><span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-semibold text-txt-secondary">{s.estado}</span></span>
            <span className="mt-1 block text-xs text-txt-secondary">{s.detalle}</span>
          </button>
        ))}
      </div>

      {editando && <div className="fixed inset-0 z-[80] flex items-start sm:items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="privacy-resolution-title" onMouseDown={(event) => { if (event.target === event.currentTarget) cerrarResolucion(); }}><form ref={resolucionDialogRef} onSubmit={guardarResolucion} className="my-3 max-h-[calc(100dvh-1.5rem)] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:my-0 sm:max-h-[calc(100dvh-2rem)] sm:p-6"><div className="flex justify-between"><div><h3 id="privacy-resolution-title" className="font-bold text-txt-primary">Resolver solicitud #{editando.id}</h3><p className="text-xs text-txt-secondary">{editando.tipo} · {editando.solicitante_nombre}</p></div><button type="button" disabled={procesando} onClick={cerrarResolucion} aria-label="Cerrar"><XCircle className="h-5 w-5" /></button></div><select value={estadoEdit} onChange={e => setEstadoEdit(e.target.value as EstadoSolicitudDatos)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm">{estados.map(e => <option key={e}>{e}</option>)}</select><textarea value={resolucion} onChange={e => setResolucion(e.target.value)} minLength={['Completada','Rechazada'].includes(estadoEdit) ? 10 : 0} maxLength={2000} placeholder="Resolución o notas…" className="min-h-28 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" /><div className="flex justify-end gap-2"><button type="button" disabled={procesando} onClick={cerrarResolucion} className="rounded-lg border border-gray-200 px-4 py-2 text-sm">Cancelar</button><button type="submit" disabled={procesando} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Guardar</button></div></form></div>}
    </section>
  );
}
