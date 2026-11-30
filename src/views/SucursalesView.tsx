import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, Boxes, Building2, Check, CheckCircle2, ChevronRight, CircleDot,
  Clock3, History, Inbox, MapPin, MessageSquareText, PackageCheck, PackageSearch,
  Pencil, Plus, RefreshCw, Send, Store, Truck, Users, X,
} from 'lucide-react';
import { StorageManager } from '../data';
import SearchSelect from '../components/SearchSelect';
import SolicitudMercanciaDialog, { type SolicitudMercanciaPayload } from '../components/SolicitudMercanciaDialog';
import { useModalDialog } from '../hooks/useModalDialog';
import type { EmpresaMiembro, PerfilUsuario, Producto, SolicitudTransferencia, Sucursal } from '../types';

interface Props {
  perfil: PerfilUsuario;
  productos: Producto[];
  puede: (permiso: string) => boolean;
  onSucursalChange: (id: number) => void;
  onRedActualizada: () => Promise<void> | void;
}

type Tab = 'resumen' | 'transferencias' | 'equipo';
type BandejaSolicitudes = 'recibidas' | 'enviadas' | 'historial';
type MiembroConSucursales = EmpresaMiembro & { sucursal_ids?: number[]; sucursal_predeterminada_id?: number | null };
const ESTADOS_FINALIZADOS = ['Completada', 'Rechazada', 'Cancelada'];

const ESTADO_TONO: Record<string, string> = {
  Borrador: 'border-gray-200 bg-gray-50 text-gray-600',
  Solicitada: 'border-amber-200 bg-amber-50 text-amber-700',
  Aprobada: 'border-sky-200 bg-sky-50 text-sky-700',
  'Aprobada parcialmente': 'border-sky-200 bg-sky-50 text-sky-700',
  'En tránsito': 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Completada: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Rechazada: 'border-rose-200 bg-rose-50 text-rose-700',
  Cancelada: 'border-gray-200 bg-gray-50 text-gray-600',
};

function EstadoBadge({ estado }: { estado: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${ESTADO_TONO[estado] ?? ESTADO_TONO.Cancelada}`}>
      <CircleDot className="h-3 w-3" />{estado}
    </span>
  );
}

function AsignacionMiembro({ miembro, sucursales, onSaved }: { miembro: MiembroConSucursales; sucursales: Sucursal[]; onSaved: () => Promise<void> | void }) {
  const iniciales = miembro.sucursal_ids?.length ? miembro.sucursal_ids : sucursales.filter((s) => s.es_principal).map((s) => s.id);
  const [seleccionadas, setSeleccionadas] = useState<number[]>(iniciales);
  const [predeterminada, setPredeterminada] = useState<number>(miembro.sucursal_predeterminada_id ?? iniciales[0] ?? 0);
  const [busy, setBusy] = useState(false);
  const [guardado, setGuardado] = useState(false);

  useEffect(() => {
    const siguientes = miembro.sucursal_ids?.length ? miembro.sucursal_ids : sucursales.filter((s) => s.es_principal).map((s) => s.id);
    setSeleccionadas(siguientes);
    setPredeterminada(miembro.sucursal_predeterminada_id ?? siguientes[0] ?? 0);
  }, [miembro.sucursal_ids, miembro.sucursal_predeterminada_id, sucursales]);

  const toggle = (id: number) => {
    setGuardado(false);
    setSeleccionadas((actual) => {
      const siguiente = actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id];
      if (!siguiente.includes(predeterminada)) setPredeterminada(siguiente[0] ?? 0);
      return siguiente;
    });
  };

  const guardar = async () => {
    if (!predeterminada || seleccionadas.length === 0) return;
    setBusy(true); setGuardado(false);
    try {
      await StorageManager.asignarSucursalesMiembro(miembro.id, seleccionadas, predeterminada);
      await onSaved(); setGuardado(true);
    } finally { setBusy(false); }
  };

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">{miembro.email.slice(0, 2).toUpperCase()}</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-txt-primary">{miembro.email}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-txt-secondary">{miembro.rol}</span>
            <span className="text-[11px] text-txt-secondary">{seleccionadas.length} asignada{seleccionadas.length === 1 ? '' : 's'}</span>
          </div>
        </div>
        {guardado && <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-label="Guardado" />}
      </div>
      <div className="mt-4 space-y-2">
        {sucursales.filter((s) => s.estado === 'Activa').map((sucursal) => {
          const seleccionada = seleccionadas.includes(sucursal.id);
          const esPredeterminada = predeterminada === sucursal.id;
          return (
            <div key={sucursal.id} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${seleccionada ? 'border-primary/25 bg-primary/5' : 'border-gray-100 bg-gray-50/70'}`}>
              <button type="button" onClick={() => toggle(sucursal.id)} className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${seleccionada ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white'}`} aria-label={`${seleccionada ? 'Quitar' : 'Asignar'} ${sucursal.nombre}`}>
                {seleccionada && <Check className="h-3.5 w-3.5" />}
              </button>
              <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-txt-primary">{sucursal.nombre}</p>{sucursal.es_principal && <p className="text-[11px] text-txt-secondary">Sucursal principal</p>}</div>
              {seleccionada && <button type="button" onClick={() => { setPredeterminada(sucursal.id); setGuardado(false); }} className={`rounded-full px-2 py-1 text-[11px] font-bold transition-colors ${esPredeterminada ? 'bg-primary text-white' : 'bg-white text-txt-secondary ring-1 ring-gray-200 hover:text-primary'}`}>{esPredeterminada ? 'Predeterminada' : 'Hacer predeterminada'}</button>}
            </div>
          );
        })}
      </div>
      <button type="button" disabled={busy || seleccionadas.length === 0} onClick={guardar} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50">
        {busy && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}Guardar asignación
      </button>
    </article>
  );
}

export default function SucursalesView({ perfil, productos, puede, onSucursalChange, onRedActualizada }: Props) {
  const [tab, setTab] = useState<Tab>('resumen');
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [transferencias, setTransferencias] = useState<SolicitudTransferencia[]>([]);
  const [miembros, setMiembros] = useState<MiembroConSucursales[]>([]);
  const [productoId, setProductoId] = useState<number>(productos.find((p) => p.tipo === 'Producto')?.id ?? 0);
  const [disponibilidad, setDisponibilidad] = useState<Array<{ sucursal_id: number; nombre: string; fisico: number; disponible: number }>>([]);
  const [cantidad, setCantidad] = useState('');
  const [nombre, setNombre] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [mensaje, setMensaje] = useState<{ texto: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [modalNueva, setModalNueva] = useState(false);
  const [editandoSucursal, setEditandoSucursal] = useState<Sucursal | null>(null);
  const [estadoSucursal, setEstadoSucursal] = useState<'Activa' | 'Inactiva'>('Activa');
  const [aprobando, setAprobando] = useState<SolicitudTransferencia | null>(null);
  const [rechazando, setRechazando] = useState<SolicitudTransferencia | null>(null);
  const [respuesta, setRespuesta] = useState('');
  const [cantidadesAprobadas, setCantidadesAprobadas] = useState<Record<string, number | ''>>({});
  const [bandejaSolicitudes, setBandejaSolicitudes] = useState<BandejaSolicitudes>(() => puede('transferencias.gestionar') ? 'recibidas' : 'enviadas');
  const [editorSolicitud, setEditorSolicitud] = useState<{ solicitud?: SolicitudTransferencia; origenInicial?: number; itemsIniciales?: Array<{ producto_id: number; cantidad: number }> } | null>(null);

  const activa = perfil.sucursalActivaId ?? (Number(localStorage.getItem('pymex_sucursal_id')) || 0);
  const sucursalActiva = sucursales.find((s) => s.id === activa);
  const productosFisicos = productos.filter((p) => p.tipo === 'Producto');
  const unidadesLocales = productosFisicos.reduce((total, p) => total + p.cantidad_disponible, 0);
  const enProceso = transferencias.filter((t) => !['Borrador', 'Completada', 'Rechazada', 'Cancelada'].includes(t.estado)).length;
  const puedeSolicitarTransferencias = puede('transferencias.solicitar');
  const puedeGestionarTransferencias = puede('transferencias.gestionar');
  const puedeUsarTransferencias = puedeSolicitarTransferencias || puedeGestionarTransferencias;
  const solicitudesRecibidas = useMemo(() => transferencias.filter((t) => t.sucursal_origen_id === activa && !ESTADOS_FINALIZADOS.includes(t.estado)), [transferencias, activa]);
  const solicitudesEnviadas = useMemo(() => transferencias.filter((t) => t.sucursal_solicitante_id === activa && !ESTADOS_FINALIZADOS.includes(t.estado)), [transferencias, activa]);
  const historialSolicitudes = useMemo(() => transferencias.filter((t) => ESTADOS_FINALIZADOS.includes(t.estado)), [transferencias]);
  const solicitudesVisibles = bandejaSolicitudes === 'recibidas' ? solicitudesRecibidas : bandejaSolicitudes === 'enviadas' ? solicitudesEnviadas : historialSolicitudes;

  const cargar = useCallback(async () => {
    const [ss, ts] = await Promise.all([StorageManager.getSucursales(), puedeUsarTransferencias ? StorageManager.getTransferencias() : Promise.resolve([])]);
    setSucursales(ss); setTransferencias(ts);
    if (puede('miembros.ver') && perfil.empresaId) setMiembros(await StorageManager.getMiembros(perfil.empresaId) as MiembroConSucursales[]);
  }, [perfil.empresaId, puede, puedeUsarTransferencias]);

  useEffect(() => { cargar().catch(() => setMensaje({ texto: 'No se pudo cargar la información de sucursales.', error: true })); }, [activa, cargar]);
  useEffect(() => {
    if (!productoId) { setDisponibilidad([]); return; }
    StorageManager.getDisponibilidadSucursales(productoId).then(setDisponibilidad).catch(() => setDisponibilidad([]));
  }, [activa, productoId, transferencias]);

  const otras = useMemo(() => disponibilidad.filter((d) => d.sucursal_id !== activa), [disponibilidad, activa]);
  const crearSucursal = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setMensaje(null);
    try {
      await StorageManager.crearSucursal({ nombre, direccion, telefono });
      setNombre(''); setDireccion(''); setTelefono(''); setModalNueva(false);
      await Promise.all([cargar(), onRedActualizada()]);
      setMensaje({ texto: 'Sucursal creada correctamente.' });
    } catch (err: any) { setMensaje({ texto: err?.message ?? 'No se pudo crear la sucursal.', error: true }); }
    finally { setBusy(false); }
  };

  const abrirEdicion = (sucursal: Sucursal) => {
    setNombre(sucursal.nombre); setDireccion(sucursal.direccion ?? ''); setTelefono(sucursal.telefono ?? '');
    setEstadoSucursal(sucursal.estado); setEditandoSucursal(sucursal); setMensaje(null);
  };

  const guardarEdicion = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editandoSucursal) return;
    setBusy(true); setMensaje(null);
    try {
      await StorageManager.actualizarSucursal(editandoSucursal.id, { nombre, direccion, telefono, estado: estadoSucursal });
      setEditandoSucursal(null); setNombre(''); setDireccion(''); setTelefono('');
      await Promise.all([cargar(), onRedActualizada()]);
      setMensaje({ texto: 'Sucursal actualizada correctamente.' });
    } catch (err: any) { setMensaje({ texto: err?.message ?? 'No se pudo actualizar la sucursal.', error: true }); }
    finally { setBusy(false); }
  };

  const guardarSolicitud = async (payload: SolicitudMercanciaPayload) => {
    setBusy(true); setMensaje(null);
    try {
      if (editorSolicitud?.solicitud) await StorageManager.actualizarSolicitudTransferencia(editorSolicitud.solicitud.id, payload);
      else await StorageManager.solicitarTransferencia(payload);
      await cargar(); setEditorSolicitud(null); setTab('transferencias'); setBandejaSolicitudes('enviadas');
      setMensaje({ texto: payload.enviar ? 'Solicitud enviada. La sucursal de origen recibió el documento.' : 'Borrador guardado. Puedes editarlo y enviarlo cuando esté listo.' });
    } catch (err: any) { setMensaje({ texto: err?.message ?? 'No se pudo guardar la solicitud.', error: true }); }
    finally { setBusy(false); }
  };

  const accionar = async (id: number, accion: 'aprobar' | 'rechazar' | 'despachar' | 'recibir' | 'cancelar', extra: Record<string, unknown> = {}) => {
    setBusy(true); setMensaje(null);
    try { await StorageManager.cambiarEstadoTransferencia(id, accion, extra); await cargar(); setMensaje({ texto: 'Solicitud actualizada correctamente.' }); return true; }
    catch (err: any) { setMensaje({ texto: err?.message ?? 'No se pudo actualizar la solicitud.', error: true }); }
    finally { setBusy(false); }
    return false;
  };

  const abrirAprobacion = (transferencia: SolicitudTransferencia) => {
    const cantidades = Object.fromEntries(transferencia.detalles.map((detalle) => {
      const disponible = productos.find((producto) => producto.id === detalle.producto_id)?.stock_disponible ?? 0;
      return [String(detalle.id), Math.min(detalle.cantidad_solicitada, disponible)];
    }));
    setCantidadesAprobadas(cantidades);
    setRespuesta('');
    setAprobando(transferencia);
  };

  const confirmarAprobacion = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!aprobando) return;
    if (Object.values(cantidadesAprobadas).some((cantidad) => cantidad === '')) {
      setMensaje({ texto: 'Completa las cantidades que deseas aprobar.', error: true });
      return;
    }
    const cantidades = Object.fromEntries(Object.entries(cantidadesAprobadas).map(([id, cantidad]) => [id, Number(cantidad)]));
    const aprobado = await accionar(aprobando.id, 'aprobar', { cantidades, respuesta: respuesta.trim() });
    if (aprobado) { setAprobando(null); setRespuesta(''); }
  };

  const confirmarRechazo = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!rechazando) return;
    const rechazado = await accionar(rechazando.id, 'rechazar', { respuesta: respuesta.trim() });
    if (rechazado) { setRechazando(null); setRespuesta(''); }
  };

  const siguienteAccion = (transferencia: SolicitudTransferencia): string => {
    if (transferencia.estado === 'Borrador') return 'La sucursal solicitante debe completar y enviar el borrador.';
    if (transferencia.estado === 'Solicitada') return 'La sucursal proveedora debe responder qué cantidades puede suplir.';
    if (['Aprobada', 'Aprobada parcialmente'].includes(transferencia.estado)) return 'La sucursal proveedora debe preparar y despachar la mercancía.';
    if (transferencia.estado === 'En tránsito') return 'La sucursal solicitante debe confirmar la recepción.';
    if (transferencia.estado === 'Completada') return 'Solicitud recibida y transferencia completada.';
    if (transferencia.estado === 'Rechazada') return 'La sucursal proveedora no pudo suplir la solicitud.';
    return 'Solicitud cancelada por la sucursal solicitante.';
  };

  const tabs: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }>; visible: boolean; count?: number }> = [
    { id: 'resumen', label: 'Resumen', icon: Store, visible: true },
    { id: 'transferencias', label: 'Solicitudes entre sucursales', icon: Truck, visible: puedeUsarTransferencias, count: enProceso },
    { id: 'equipo', label: 'Equipo', icon: Users, visible: puede('miembros.gestionar') },
  ];

  const cerrarNueva = useCallback(() => setModalNueva(false), []);
  const cerrarEditar = useCallback(() => setEditandoSucursal(null), []);
  const cerrarAprobar = useCallback(() => { setAprobando(null); setRespuesta(''); }, []);
  const cerrarRechazar = useCallback(() => { setRechazando(null); setRespuesta(''); }, []);
  const { dialogRef: nuevaFormRef } = useModalDialog<HTMLFormElement>(cerrarNueva, modalNueva);
  const { dialogRef: editarFormRef } = useModalDialog<HTMLFormElement>(cerrarEditar, !!editandoSucursal && !busy);
  const { dialogRef: aprobarFormRef } = useModalDialog<HTMLFormElement>(cerrarAprobar, !!aprobando && !busy);
  const { dialogRef: rechazarFormRef } = useModalDialog<HTMLFormElement>(cerrarRechazar, !!rechazando && !busy);

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--color-primary-dark),var(--color-primary))] px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" /><div className="absolute -bottom-24 right-1/3 h-44 w-44 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20 backdrop-blur"><Building2 className="h-6 w-6" /></div>
            <div>
              <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Red de sucursales</h1><span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ring-1 ring-white/20">{sucursales.length} locales</span></div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">Controla existencias, personal y transferencias sin mezclar las operaciones de cada local.</p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-black/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15"><MapPin className="h-3.5 w-3.5" />Trabajando en: {sucursalActiva?.nombre ?? 'Sucursal activa'}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setMensaje(null); void cargar(); }} className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold ring-1 ring-white/20 transition hover:bg-white/20"><RefreshCw className="h-4 w-4" /> Actualizar</button>
            {puede('empresa.editar') && <button type="button" onClick={() => { setNombre(''); setDireccion(''); setTelefono(''); setModalNueva(true); }} className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-primary shadow-sm transition hover:bg-white/90"><Plus className="h-4 w-4" /> Nueva sucursal</button>}
          </div>
        </div>
      </section>

      {mensaje && <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm ${mensaje.error ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`} role="status">
        {mensaje.error ? <CircleDot className="h-5 w-5 shrink-0" /> : <CheckCircle2 className="h-5 w-5 shrink-0" />}<span className="min-w-0 flex-1">{mensaje.texto}</span><button type="button" onClick={() => setMensaje(null)} className="rounded-lg p-1 hover:bg-black/5" aria-label="Cerrar"><X className="h-4 w-4" /></button>
      </div>}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Sucursales activas', value: sucursales.filter((s) => s.estado === 'Activa').length, detail: 'Dentro de la empresa', icon: Building2, tone: 'bg-primary/10 text-primary' },
          { label: 'Unidades aquí', value: unidadesLocales.toLocaleString('es-DO'), detail: sucursalActiva?.nombre ?? 'Sucursal activa', icon: Boxes, tone: 'bg-sky-50 text-sky-600' },
          { label: 'Productos aquí', value: productosFisicos.filter((p) => p.cantidad_disponible > 0).length, detail: `${productosFisicos.length} registrados`, icon: PackageCheck, tone: 'bg-emerald-50 text-emerald-600' },
          { label: 'En proceso', value: enProceso, detail: 'Solicitudes activas', icon: Clock3, tone: 'bg-amber-50 text-amber-600' },
        ].map(({ label, value, detail, icon: Icon, tone }) => <article key={label} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"><div className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><Icon className="h-4 w-4" /></div><p className="mt-3 text-2xl font-bold tracking-tight text-txt-primary">{value}</p><p className="mt-0.5 text-xs font-semibold text-txt-primary">{label}</p><p className="mt-1 truncate text-[11px] text-txt-secondary">{detail}</p></article>)}
      </section>

      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm">
        {tabs.filter((item) => item.visible).map(({ id, label, icon: Icon, count }) => <button key={id} type="button" onClick={() => setTab(id)} className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors ${tab === id ? 'bg-primary text-white shadow-sm' : 'text-txt-secondary hover:bg-gray-50 hover:text-txt-primary'}`}><Icon className="h-4 w-4" /> {label}{Boolean(count) && <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${tab === id ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700'}`}>{count}</span>}</button>)}
      </div>

      {tab === 'resumen' && <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-txt-primary">Tus locales</h2><p className="mt-1 text-xs text-txt-secondary">Cambia de contexto solamente cuando necesites trabajar en otro local.</p></div><Store className="h-5 w-5 text-primary" /></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {sucursales.map((sucursal) => { const esActiva = sucursal.id === activa; return <article key={sucursal.id} className={`group relative overflow-hidden rounded-2xl border p-4 transition-all ${esActiva ? 'border-primary bg-primary/[0.04] shadow-sm ring-1 ring-primary/10' : 'border-gray-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md'}`}>
              {esActiva && <div className="absolute inset-x-0 top-0 h-1 bg-primary" />}<div className="flex items-start gap-3"><div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${esActiva ? 'bg-primary text-white' : 'bg-gray-100 text-txt-secondary group-hover:bg-primary/10 group-hover:text-primary'}`}><Building2 className="h-5 w-5" /></div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="truncate text-sm font-bold text-txt-primary">{sucursal.nombre}</h3><div className="flex items-center gap-1">{sucursal.estado === 'Inactiva' && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-gray-500">Inactiva</span>}{esActiva && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary">Activa</span>}{puede('empresa.editar') && <button type="button" onClick={() => abrirEdicion(sucursal)} className="rounded-lg p-1 text-txt-secondary hover:bg-gray-100 hover:text-primary" aria-label={`Editar ${sucursal.nombre}`}><Pencil className="h-3.5 w-3.5" /></button>}</div></div><p className="mt-1 text-[11px] font-medium text-txt-secondary">{sucursal.codigo}{sucursal.es_principal ? ' · Principal' : ''}</p></div></div>
              <div className="mt-4 flex min-h-8 items-center gap-2 border-t border-gray-100 pt-3"><MapPin className="h-3.5 w-3.5 shrink-0 text-txt-secondary" /><p className="min-w-0 flex-1 truncate text-[11px] text-txt-secondary">{sucursal.direccion || 'Sin dirección registrada'}</p></div>
              {sucursal.estado === 'Activa' && sucursal.asignada && !esActiva && <button type="button" onClick={() => onSucursalChange(sucursal.id)} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-primary/20 bg-white px-3 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white">Trabajar aquí <ChevronRight className="h-3.5 w-3.5" /></button>}
            </article>; })}
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-txt-primary">Disponibilidad cruzada</h2><p className="mt-1 text-xs text-txt-secondary">{puedeSolicitarTransferencias ? 'Consulta y solicita mercancía sin salir de tu sucursal.' : 'Consulta las existencias disponibles en los demás locales.'}</p></div><PackageSearch className="h-5 w-5 text-primary" /></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_110px]"><label className="space-y-1.5"><span className="text-[11px] font-bold uppercase tracking-wide text-txt-secondary">Producto</span><SearchSelect ariaLabel="Producto para consultar disponibilidad" value={productoId ? String(productoId) : ''} onChange={(value) => setProductoId(Number(value) || 0)} placeholder="Buscar producto…" options={productosFisicos.map((p) => ({ value: String(p.id), label: `${p.codigo} · ${p.nombre}`, description: `${p.categoria || p.tipo} · ${p.cantidad_disponible} en esta sucursal`, searchText: `${p.codigo} ${p.nombre} ${p.categoria || ''}` }))} /></label><label className="space-y-1.5"><span className="text-[11px] font-bold uppercase tracking-wide text-txt-secondary">Cantidad</span><input type="number" min={1} max={1_000_000} value={cantidad} placeholder="Ej. 10" onChange={(e) => setCantidad(e.target.value)} className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm font-semibold outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10" /></label></div>
          <div className="mt-5 space-y-2.5">{otras.length === 0 && <div className="rounded-2xl border border-dashed border-gray-200 py-8 text-center text-xs text-txt-secondary">No hay otras sucursales disponibles.</div>}{otras.map((item) => <article key={item.sucursal_id} className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3.5"><div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.disponible > 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-200 text-gray-500'}`}><Boxes className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-txt-primary">{item.nombre}</p><div className="mt-1 flex items-center gap-2 text-[11px] text-txt-secondary"><span className={item.disponible > 0 ? 'font-bold text-emerald-600' : ''}>{item.disponible} disponibles</span><span>·</span><span>{item.fisico} físicos</span></div></div>{puedeSolicitarTransferencias && <button type="button" disabled={busy || !productoId || !Number.isSafeInteger(Number(cantidad)) || Number(cantidad) <= 0} onClick={() => setEditorSolicitud({ origenInicial: item.sucursal_id, itemsIniciales: [{ producto_id: productoId, cantidad: Number(cantidad) }] })} title={item.disponible <= 0 ? 'Puedes preparar la solicitud; la sucursal de origen confirmará la cantidad disponible.' : undefined} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-bold text-white shadow-sm transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 disabled:shadow-none"><Plus className="h-3.5 w-3.5" /><span className="hidden sm:inline">Preparar</span></button>}</article>)}</div>
        </section>
      </div>}

      {tab === 'transferencias' && <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><h2 className="text-lg font-bold text-txt-primary">Solicitudes entre sucursales</h2><p className="mt-1 text-xs text-txt-secondary">Solicita productos, recibe una respuesta por cantidades y confirma el despacho y la recepción.</p></div>
          {puedeSolicitarTransferencias && <button type="button" onClick={() => setEditorSolicitud({})} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white hover:bg-primary-dark"><Plus className="h-4 w-4" />Nueva solicitud</button>}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-gray-100 p-1.5">
          {([
            { id: 'recibidas' as const, label: 'Recibidas', count: solicitudesRecibidas.length, icon: Inbox },
            { id: 'enviadas' as const, label: 'Enviadas', count: solicitudesEnviadas.length, icon: Send },
            { id: 'historial' as const, label: 'Historial', count: historialSolicitudes.length, icon: History },
          ]).map(({ id, label, count, icon: Icon }) => <button key={id} type="button" onClick={() => setBandejaSolicitudes(id)} className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${bandejaSolicitudes === id ? 'bg-white text-primary shadow-sm' : 'text-txt-secondary hover:text-txt-primary'}`}><Icon className="h-4 w-4 shrink-0" /><span className="truncate">{label}</span><span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[11px]">{count}</span></button>)}
        </div>

        <div className="mt-5 space-y-4">
          {solicitudesVisibles.length === 0 && <div className="rounded-2xl border border-dashed border-gray-200 px-5 py-14 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-txt-secondary"><Truck className="h-6 w-6" /></div><p className="mt-3 text-sm font-bold text-txt-primary">No hay solicitudes en esta bandeja</p><p className="mt-1 text-xs text-txt-secondary">Las solicitudes aparecerán aquí según su origen y estado.</p></div>}
          {solicitudesVisibles.map((t) => {
            const tieneCantidadesRespondidas = ['Aprobada', 'Aprobada parcialmente', 'En tránsito', 'Completada'].includes(t.estado);
            const esSolicitudRecibida = t.sucursal_origen_id === activa;
            return <article key={t.id} className="overflow-hidden rounded-2xl border border-gray-200 transition-shadow hover:shadow-md">
              <div className="p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-extrabold text-txt-primary">Solicitud #{t.id}</span><EstadoBadge estado={t.estado} /></div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-txt-secondary"><span className="font-semibold text-txt-primary">{t.sucursal_solicitante}</span><span>solicita a</span><ArrowRight className="h-3.5 w-3.5 text-primary" /><span className="font-semibold text-txt-primary">{t.sucursal_origen}</span></div>
                  </div>
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    {puedeSolicitarTransferencias && t.sucursal_solicitante_id === activa && t.estado === 'Borrador' && <button type="button" disabled={busy} onClick={() => setEditorSolicitud({ solicitud: t })} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-primary/20 px-3 text-xs font-bold text-primary hover:bg-primary/5"><Pencil className="h-3.5 w-3.5" />Editar borrador</button>}
                    {puedeGestionarTransferencias && esSolicitudRecibida && t.estado === 'Solicitada' && <><button type="button" disabled={busy} onClick={() => abrirAprobacion(t)} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"><Check className="h-3.5 w-3.5" />Responder y aprobar</button><button type="button" disabled={busy} onClick={() => { setRespuesta(''); setRechazando(t); }} className="h-9 rounded-xl border border-rose-200 px-3 text-xs font-bold text-rose-600 hover:bg-rose-50">Rechazar</button></>}
                    {puedeGestionarTransferencias && esSolicitudRecibida && ['Aprobada', 'Aprobada parcialmente'].includes(t.estado) && <button type="button" disabled={busy} onClick={() => accionar(t.id, 'despachar')} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-bold text-white hover:bg-primary-dark"><Truck className="h-3.5 w-3.5" />Despachar</button>}
                    {puedeGestionarTransferencias && t.sucursal_solicitante_id === activa && t.estado === 'En tránsito' && <button type="button" disabled={busy} onClick={() => accionar(t.id, 'recibir')} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"><PackageCheck className="h-3.5 w-3.5" />Confirmar recepción</button>}
                    {puedeSolicitarTransferencias && t.sucursal_solicitante_id === activa && ['Borrador', 'Solicitada', 'Aprobada', 'Aprobada parcialmente'].includes(t.estado) && <button type="button" disabled={busy} onClick={() => accionar(t.id, 'cancelar')} className="h-9 rounded-xl border border-gray-200 px-3 text-xs font-bold text-txt-secondary hover:bg-gray-50">Cancelar</button>}
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-txt-secondary"><tr><th className="px-3 py-2.5">Producto</th><th className="px-3 py-2.5 text-right">Solicitado</th>{esSolicitudRecibida && t.estado === 'Solicitada' && <th className="px-3 py-2.5 text-right">Disponible aquí</th>}<th className="px-3 py-2.5 text-right">Aprobado</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">{t.detalles.map((detalle) => { const disponible = productos.find((producto) => producto.id === detalle.producto_id)?.stock_disponible ?? 0; return <tr key={detalle.id} className="transition-colors hover:bg-gray-50/50"><td className="px-3 py-3 font-semibold text-txt-primary">{detalle.producto}</td><td className="px-3 py-3 text-right font-mono">{detalle.cantidad_solicitada}</td>{esSolicitudRecibida && t.estado === 'Solicitada' && <td className={`px-3 py-3 text-right font-mono font-bold ${disponible >= detalle.cantidad_solicitada ? 'text-emerald-600' : 'text-amber-600'}`}>{disponible}</td>}<td className="px-3 py-3 text-right font-mono font-bold text-primary">{tieneCantidadesRespondidas ? detalle.cantidad_aprobada : '—'}</td></tr>; })}</tbody>
                  </table>
                </div>

                {t.observaciones && <div className="mt-3 rounded-xl bg-gray-50 px-3 py-2.5 text-xs text-txt-secondary"><span className="font-bold text-txt-primary">Solicitud:</span> {t.observaciones}</div>}
                {t.respuesta && <div className="mt-3 flex gap-2 rounded-xl border border-primary/10 bg-primary/5 px-3 py-2.5 text-xs text-primary-dark"><MessageSquareText className="mt-0.5 h-4 w-4 shrink-0" /><span><strong>Respuesta de {t.sucursal_origen}:</strong> {t.respuesta}</span></div>}
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/70 px-3 py-2.5 text-xs text-amber-800"><Clock3 className="mt-0.5 h-4 w-4 shrink-0" /><span><strong>Siguiente paso:</strong> {siguienteAccion(t)}</span></div>
              </div>
            </article>;
          })}
        </div>
      </section>}

      {tab === 'equipo' && puede('miembros.gestionar') && <section className="rounded-3xl border border-gray-200 bg-gray-50/50 p-5 shadow-sm sm:p-6"><div><h2 className="text-lg font-bold text-txt-primary">Asignación del equipo</h2><p className="mt-1 text-xs text-txt-secondary">Define en qué locales puede trabajar cada persona y cuál se abrirá al iniciar sesión.</p></div><div className="mt-5 grid gap-4 lg:grid-cols-2">{miembros.map((miembro) => <React.Fragment key={miembro.id}><AsignacionMiembro miembro={miembro} sucursales={sucursales} onSaved={cargar} /></React.Fragment>)}</div></section>}

      {modalNueva && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="nueva-sucursal-title" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalNueva(false); }}><form ref={nuevaFormRef} onSubmit={crearSucursal} className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl flex flex-col max-h-[calc(100dvh-2rem)]"><div className="shrink-0 border-b border-gray-100 bg-gray-50/80 px-6 py-5"><div className="flex items-start gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></div><div className="min-w-0 flex-1"><h2 id="nueva-sucursal-title" className="text-lg font-bold text-txt-primary">Agregar sucursal</h2><p className="mt-1 text-xs text-txt-secondary">Se creará con inventario independiente en cero.</p></div><button type="button" onClick={() => setModalNueva(false)} className="rounded-xl p-2 text-txt-secondary hover:bg-gray-200/70" aria-label="Cerrar"><X className="h-5 w-5" /></button></div></div><div className="space-y-4 overflow-y-auto flex-1 px-6 py-6"><label className="block space-y-1.5"><span className="text-xs font-bold text-txt-primary">Nombre del local</span><input autoFocus required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Sucursal Santiago" className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10" /></label><label className="block space-y-1.5"><span className="text-xs font-bold text-txt-primary">Dirección <span className="font-normal text-txt-secondary">(opcional)</span></span><input value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Ciudad, sector o dirección" className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10" /></label><label className="block space-y-1.5"><span className="text-xs font-bold text-txt-primary">Teléfono <span className="font-normal text-txt-secondary">(opcional)</span></span><input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Ej. 809-555-0100" className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10" /></label></div><div className="grid grid-cols-2 gap-3 border-t border-gray-100 bg-gray-50/60 px-6 py-4"><button type="button" onClick={() => setModalNueva(false)} className="h-10 rounded-xl border border-gray-200 bg-white text-sm font-bold text-txt-secondary hover:bg-gray-50">Cancelar</button><button disabled={busy} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white shadow-sm hover:bg-primary-dark disabled:opacity-50">{busy ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Crear sucursal</button></div></form></div>}

      {editandoSucursal && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="editar-sucursal-title" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) setEditandoSucursal(null); }}><form ref={editarFormRef} onSubmit={guardarEdicion} className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl flex flex-col max-h-[calc(100dvh-2rem)]"><div className="shrink-0 flex items-start gap-3 border-b border-gray-100 bg-gray-50 px-6 py-5"><div className="min-w-0 flex-1"><h2 id="editar-sucursal-title" className="text-lg font-bold text-txt-primary">Editar sucursal</h2><p className="mt-1 text-xs text-txt-secondary">Actualiza los datos y la disponibilidad operativa del local.</p></div><button type="button" disabled={busy} onClick={() => setEditandoSucursal(null)} className="rounded-xl p-2 text-txt-secondary hover:bg-gray-200" aria-label="Cerrar"><X className="h-5 w-5" /></button></div><div className="space-y-4 overflow-y-auto flex-1 px-6 py-5"><label className="block space-y-1.5"><span className="text-xs font-bold text-txt-primary">Nombre</span><input autoFocus required value={nombre} onChange={(e) => setNombre(e.target.value)} className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" /></label><label className="block space-y-1.5"><span className="text-xs font-bold text-txt-primary">Dirección</span><input value={direccion} onChange={(e) => setDireccion(e.target.value)} className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" /></label><label className="block space-y-1.5"><span className="text-xs font-bold text-txt-primary">Teléfono</span><input value={telefono} onChange={(e) => setTelefono(e.target.value)} className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" /></label><label className="block space-y-1.5"><span className="text-xs font-bold text-txt-primary">Estado</span><select value={estadoSucursal} disabled={editandoSucursal.es_principal} onChange={(e) => setEstadoSucursal(e.target.value as 'Activa' | 'Inactiva')} className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"><option value="Activa">Activa</option><option value="Inactiva">Inactiva</option></select>{editandoSucursal.es_principal && <span className="block text-[11px] text-txt-secondary">La sucursal principal siempre debe permanecer activa.</span>}</label></div><div className="grid grid-cols-2 gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4"><button type="button" disabled={busy} onClick={() => setEditandoSucursal(null)} className="h-10 rounded-xl border border-gray-200 bg-white text-sm font-bold text-txt-secondary">Cancelar</button><button disabled={busy} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white disabled:opacity-50">{busy && <RefreshCw className="h-4 w-4 animate-spin" />}Guardar cambios</button></div></form></div>}

      {aprobando && <div className="fixed inset-0 z-[75] flex items-start sm:items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="aprobar-transferencia-title" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) { setAprobando(null); setRespuesta(''); } }}>
        <form ref={aprobarFormRef} onSubmit={confirmarAprobacion} className="my-3 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl sm:my-0 sm:max-h-[calc(100dvh-2rem)]">
          <div className="flex items-start gap-3 border-b border-gray-100 bg-gray-50 px-6 py-5"><div className="min-w-0 flex-1"><h2 id="aprobar-transferencia-title" className="text-lg font-bold text-txt-primary">Responder solicitud #{aprobando.id}</h2><p className="mt-1 text-xs text-txt-secondary">Indica exactamente cuánto puede suplir {sucursalActiva?.nombre ?? 'esta sucursal'}.</p></div><button type="button" disabled={busy} onClick={() => { setAprobando(null); setRespuesta(''); }} className="rounded-xl p-2 text-txt-secondary hover:bg-gray-200" aria-label="Cerrar"><X className="h-5 w-5" /></button></div>
          <div className="min-h-0 flex-1 space-y-3 overflow-x-auto overflow-y-auto px-5 py-5 sm:px-6">
            <div className="grid grid-cols-[1fr_84px_92px] gap-2 px-3 text-[11px] font-bold uppercase tracking-wider text-txt-secondary"><span>Producto</span><span className="text-right">Disponible</span><span className="text-right">A suplir</span></div>
            {aprobando.detalles.map((detalle) => { const disponible = productos.find((producto) => producto.id === detalle.producto_id)?.stock_disponible ?? 0; const maximo = Math.min(detalle.cantidad_solicitada, disponible); return <label key={detalle.id} className="grid grid-cols-[1fr_84px_92px] items-center gap-2 rounded-xl border border-gray-100 p-3"><span><span className="block text-sm font-bold text-txt-primary">{detalle.producto}</span><span className="mt-0.5 block text-[11px] text-txt-secondary">Solicitado: {detalle.cantidad_solicitada}</span></span><span className={`text-right font-mono text-sm font-bold ${disponible >= detalle.cantidad_solicitada ? 'text-emerald-600' : 'text-amber-600'}`}>{disponible}</span><input type="number" min={0} max={maximo} step={1} required value={cantidadesAprobadas[String(detalle.id)] ?? ''} onChange={(event) => setCantidadesAprobadas((actual) => ({ ...actual, [String(detalle.id)]: event.target.value === '' ? '' : Math.min(maximo, Math.max(0, Math.floor(Number(event.target.value)))) }))} aria-label={`Cantidad a suplir de ${detalle.producto}`} className="h-10 rounded-xl border border-gray-200 px-3 text-right text-sm font-bold outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" /></label>; })}
            <label className="block space-y-1.5 pt-2"><span className="text-xs font-bold text-txt-primary">Respuesta para la sucursal solicitante</span><textarea required minLength={3} maxLength={500} value={respuesta} onChange={(event) => setRespuesta(event.target.value)} placeholder="Ej. Podemos suplir las cantidades indicadas y despachar esta tarde." className="min-h-24 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4"><button type="button" disabled={busy} onClick={() => { setAprobando(null); setRespuesta(''); }} className="h-10 rounded-xl border border-gray-200 bg-white text-sm font-bold text-txt-secondary">Cancelar</button><button disabled={busy || respuesta.trim().length < 3 || Object.values(cantidadesAprobadas).every((valor) => Number(valor) === 0)} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-bold text-white disabled:opacity-50">{busy && <RefreshCw className="h-4 w-4 animate-spin" />}Enviar respuesta</button></div>
        </form>
      </div>}

      {rechazando && <div className="fixed inset-0 z-[75] flex items-start sm:items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="rechazar-transferencia-title" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) { setRechazando(null); setRespuesta(''); } }}>
        <form ref={rechazarFormRef} onSubmit={confirmarRechazo} className="my-3 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl sm:my-0 sm:max-h-[calc(100dvh-2rem)]">
          <div className="flex items-start gap-3 border-b border-gray-100 bg-rose-50 px-6 py-5"><div className="min-w-0 flex-1"><h2 id="rechazar-transferencia-title" className="text-lg font-bold text-txt-primary">Rechazar solicitud #{rechazando.id}</h2><p className="mt-1 text-xs text-txt-secondary">Explica por qué esta sucursal no puede suplirla.</p></div><button type="button" disabled={busy} onClick={() => { setRechazando(null); setRespuesta(''); }} className="rounded-xl p-2 text-txt-secondary hover:bg-rose-100" aria-label="Cerrar"><X className="h-5 w-5" /></button></div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6"><label className="block space-y-1.5"><span className="text-xs font-bold text-txt-primary">Motivo del rechazo</span><textarea autoFocus required minLength={3} maxLength={500} value={respuesta} onChange={(event) => setRespuesta(event.target.value)} placeholder="Ej. No contamos con existencias suficientes esta semana." className="min-h-28 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100" /></label></div>
          <div className="grid grid-cols-2 gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4"><button type="button" disabled={busy} onClick={() => { setRechazando(null); setRespuesta(''); }} className="h-10 rounded-xl border border-gray-200 bg-white text-sm font-bold text-txt-secondary">Cancelar</button><button disabled={busy || respuesta.trim().length < 3} className="h-10 rounded-xl bg-rose-600 text-sm font-bold text-white disabled:opacity-50">Confirmar rechazo</button></div>
        </form>
      </div>}

      {editorSolicitud && <SolicitudMercanciaDialog activa={activa} sucursales={sucursales} productos={productos} solicitud={editorSolicitud.solicitud} origenInicial={editorSolicitud.origenInicial} itemsIniciales={editorSolicitud.itemsIniciales} busy={busy} onClose={() => setEditorSolicitud(null)} onSave={guardarSolicitud} />}
    </div>
  );
}
