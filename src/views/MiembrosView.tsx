/**
 * El dueño crea cuentas y administra roles, permisos y acceso de su equipo.
 * Los empleados con `miembros.gestionar` pueden gestionar otros empleados
 * dentro de los límites que verifica el servidor.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Mail, Pencil, Plus, ShieldCheck, Tag, Trash2, UserCheck, UserX } from 'lucide-react';
import { EmpresaMiembro, PerfilUsuario, RolPlantilla } from '../types';
import { StorageManager } from '../data';
import { CATALOGO_PERMISOS } from '../permissions';
import { useConfirm } from '../components/ConfirmDialog';
import { useModalDialog } from '../hooks/useModalDialog';

interface MiembrosViewProps {
  id?: string;
  empresaId: number;
  perfil: PerfilUsuario;
  puede: (permiso: string) => boolean;
}

export default function MiembrosView({ id, empresaId, perfil, puede }: MiembrosViewProps) {
  const { confirm, confirmDialog } = useConfirm();
  const [miembros, setMiembros] = useState<EmpresaMiembro[]>([]);
  const [plantillas, setPlantillas] = useState<RolPlantilla[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const puedeGestionar = puede('miembros.gestionar');
  const puedeCrear = perfil.rol === 'dueño';

  const cargar = async () => {
    setCargando(true);
    try {
      const [m, p] = await Promise.all([
        StorageManager.getMiembros(empresaId),
        StorageManager.getRolesPlantilla(),
      ]);
      setMiembros(m);
      setPlantillas(p);
      setError(null);
    } catch {
      setError('No se pudieron cargar los datos del equipo.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresaId]);

  // ── Estado edición de miembro ─────────────────────────────────────────────
  const [editando, setEditando] = useState<EmpresaMiembro | null>(null);
  const [permisosEdit, setPermisosEdit] = useState<string[]>([]);
  const [rolEdit, setRolEdit] = useState<'dueño' | 'empleado'>('empleado');
  const [alcanceEdit, setAlcanceEdit] = useState<'empresa' | 'propio'>('empresa');
  const [plantillaEdit, setPlantillaEdit] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);

  // ── Estado creación de miembro ────────────────────────────────────────────
  const [creando, setCreando] = useState(false);
  const [nuevoEmail, setNuevoEmail] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [nuevaPasswordConfirmacion, setNuevaPasswordConfirmacion] = useState('');
  const [nuevosPermisos, setNuevosPermisos] = useState<string[]>([]);
  const [nuevoRol, setNuevoRol] = useState<'dueño' | 'empleado'>('empleado');
  const [nuevoAlcance, setNuevoAlcance] = useState<'empresa' | 'propio'>('empresa');
  const [nuevaPlantilla, setNuevaPlantilla] = useState<number | null>(null);
  const [guardandoNuevo, setGuardandoNuevo] = useState(false);

  // ── Estado gestión de plantillas ──────────────────────────────────────────
  const [mostrarPlantillas, setMostrarPlantillas] = useState(false);
  const [editandoPlantilla, setEditandoPlantilla] = useState<RolPlantilla | null>(null);
  const [creandoPlantilla, setCreandoPlantilla] = useState(false);
  const [plantillaNombre, setPlantillaNombre] = useState('');
  const [plantillaPermisos, setPlantillaPermisos] = useState<string[]>([]);
  const [guardandoPlantilla, setGuardandoPlantilla] = useState(false);

  // ── Helpers de permisos ───────────────────────────────────────────────────
  const togglePermiso = (clave: string) =>
    setPermisosEdit(prev => prev.includes(clave) ? prev.filter(p => p !== clave) : [...prev, clave]);

  const toggleNuevoPermiso = (clave: string) =>
    setNuevosPermisos(prev => prev.includes(clave) ? prev.filter(p => p !== clave) : [...prev, clave]);

  const togglePlantillaPermiso = (clave: string) =>
    setPlantillaPermisos(prev => prev.includes(clave) ? prev.filter(p => p !== clave) : [...prev, clave]);

  // Al seleccionar plantilla en el modal de creación
  const aplicarPlantillaEnNuevo = (pid: number | null) => {
    setNuevaPlantilla(pid);
    if (pid !== null) {
      const p = plantillas.find(p => p.id === pid);
      if (p) setNuevosPermisos([...p.permisos]);
    }
  };

  // Al seleccionar plantilla en el modal de edición
  const aplicarPlantillaEnEdit = (pid: number | null) => {
    setPlantillaEdit(pid);
    if (pid !== null) {
      const p = plantillas.find(p => p.id === pid);
      if (p) setPermisosEdit([...p.permisos]);
    }
  };

  // ── Acciones de miembro ───────────────────────────────────────────────────
  const abrirEdicion = (m: EmpresaMiembro) => {
    setEditando(m);
    setPermisosEdit(m.permisos);
    setRolEdit(m.rol);
    setAlcanceEdit(m.alcance_datos ?? 'empresa');
    setPlantillaEdit(m.rol_plantilla_id ?? null);
  };

  const cerrarCreacion = useCallback(() => {
    setCreando(false);
    setNuevoEmail('');
    setNuevaPassword('');
    setNuevaPasswordConfirmacion('');
    setNuevosPermisos([]);
    setNuevoRol('empleado');
    setNuevoAlcance('empresa');
    setNuevaPlantilla(null);
  }, []);

  const handleCrear = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (nuevaPassword.length < 8) { setError('La contraseña temporal debe tener al menos 8 caracteres.'); return; }
    if (nuevaPassword !== nuevaPasswordConfirmacion) { setError('Las contraseñas no coinciden.'); return; }
    setGuardandoNuevo(true);
    const resultado = await StorageManager.crearMiembroConCuenta({
      empresaId,
      email: nuevoEmail,
      password: nuevaPassword,
      permisos: nuevoRol === 'dueño' ? [] : nuevosPermisos,
      rol: nuevoRol,
      alcance_datos: nuevoRol === 'dueño' ? 'empresa' : nuevoAlcance,
    });
    setGuardandoNuevo(false);
    if (resultado.error) { setError(resultado.error); return; }
    cerrarCreacion();
    await cargar();
  };

  const handleGuardar = async () => {
    if (!editando) return;
    setGuardando(true);
    try {
      await StorageManager.actualizarMiembro(editando.id, {
        rol: rolEdit,
        permisos: rolEdit === 'dueño' ? [] : permisosEdit,
        estado: editando.estado,
        alcance_datos: rolEdit === 'empleado' ? alcanceEdit : 'empresa',
        rol_plantilla_id: rolEdit === 'empleado' ? plantillaEdit : null,
      });
      setEditando(null);
      await cargar();
    } catch (err) {
      setError((err as { message?: string })?.message ?? 'No se pudo actualizar el miembro.');
    } finally {
      setGuardando(false);
    }
  };

  const handleDesactivar = async (m: EmpresaMiembro) => {
    const ok = await confirm({
      title: 'Desactivar miembro',
      message: (<>¿Seguro que deseas desactivar a <strong className="text-txt-primary">{m.email}</strong>? Perderá acceso al panel de inmediato.</>),
      confirmLabel: 'Desactivar',
      tone: 'danger'
    });
    if (!ok) return;
    try {
      await StorageManager.desactivarMiembro(m.id);
      await cargar();
    } catch (err) {
      setError((err as { message?: string })?.message ?? 'No se pudo desactivar al miembro.');
    }
  };

  const handleReactivar = async (m: EmpresaMiembro) => {
    try {
      await StorageManager.actualizarMiembro(m.id, { rol: m.rol, permisos: m.permisos, estado: 'Activo', alcance_datos: m.alcance_datos });
      await cargar();
    } catch (err) {
      setError((err as { message?: string })?.message ?? 'No se pudo reactivar al miembro.');
    }
  };

  // ── Acciones de plantilla ─────────────────────────────────────────────────
  const abrirCrearPlantilla = () => {
    setCreandoPlantilla(true);
    setEditandoPlantilla(null);
    setPlantillaNombre('');
    setPlantillaPermisos([]);
  };

  const abrirEditarPlantilla = (p: RolPlantilla) => {
    setEditandoPlantilla(p);
    setCreandoPlantilla(false);
    setPlantillaNombre(p.nombre);
    setPlantillaPermisos([...p.permisos]);
  };

  const cerrarModalPlantilla = useCallback(() => {
    setCreandoPlantilla(false);
    setEditandoPlantilla(null);
  }, []);

  const handleGuardarPlantilla = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!plantillaNombre.trim()) return;
    setGuardandoPlantilla(true);
    try {
      if (editandoPlantilla) {
        await StorageManager.actualizarRolPlantilla(editandoPlantilla.id, { nombre: plantillaNombre.trim(), permisos: plantillaPermisos });
      } else {
        await StorageManager.crearRolPlantilla({ nombre: plantillaNombre.trim(), permisos: plantillaPermisos });
      }
      cerrarModalPlantilla();
      await cargar();
    } catch (err) {
      setError((err as { message?: string })?.message ?? 'No se pudo guardar la plantilla.');
    } finally {
      setGuardandoPlantilla(false);
    }
  };

  const handleEliminarPlantilla = async (p: RolPlantilla) => {
    const ok = await confirm({
      title: 'Eliminar plantilla',
      message: (<>¿Eliminar la plantilla <strong className="text-txt-primary">"{p.nombre}"</strong>? Los empleados que la tenían asignada conservan sus permisos actuales.</>),
      confirmLabel: 'Eliminar',
      tone: 'danger'
    });
    if (!ok) return;
    try {
      await StorageManager.eliminarRolPlantilla(p.id);
      await cargar();
    } catch (err) {
      setError((err as { message?: string })?.message ?? 'No se pudo eliminar la plantilla.');
    }
  };

  // ── Modal refs ────────────────────────────────────────────────────────────
  const closeEditar = useCallback(() => setEditando(null), []);
  const { dialogRef: crearModalRef } = useModalDialog(cerrarCreacion, creando && !guardandoNuevo);
  const { dialogRef: editarModalRef } = useModalDialog(closeEditar, !!editando && !guardando);
  const { dialogRef: plantillaModalRef } = useModalDialog(cerrarModalPlantilla, (creandoPlantilla || !!editandoPlantilla) && !guardandoPlantilla);

  // ── Subcomponente: selector de plantilla ──────────────────────────────────
  const SelectorPlantilla = ({ value, onChange }: { value: number | null; onChange: (id: number | null) => void }) => (
    plantillas.length > 0 ? (
      <label className="block space-y-1">
        <span className="text-xs font-semibold text-txt-secondary">Aplicar plantilla de rol</span>
        <select
          value={value ?? ''}
          onChange={e => onChange(e.target.value ? Number(e.target.value) : null)}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary"
        >
          <option value="">Sin plantilla — permisos manuales</option>
          {plantillas.map(p => (
            <option key={p.id} value={p.id}>{p.nombre} ({p.permisos.length} permisos)</option>
          ))}
        </select>
        <p className="text-[11px] text-txt-secondary">Al elegir una plantilla se cargan sus permisos como punto de partida. Puedes ajustarlos después.</p>
      </label>
    ) : null
  );

  // ── Subcomponente: checkboxes de permisos ─────────────────────────────────
  const CheckboxesPermisos = ({ activos, onToggle }: { activos: string[]; onToggle: (clave: string) => void }) => (
    <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {Object.entries(CATALOGO_PERMISOS).map(([modulo, def]) => (
        <div key={modulo} className="space-y-1">
          <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">{def.etiqueta}</p>
          {def.acciones.map(accion => (
            <label key={accion.clave} className="flex items-start gap-2 text-xs text-txt-primary">
              <input type="checkbox" className="mt-0.5" checked={activos.includes(accion.clave)} onChange={() => onToggle(accion.clave)} />
              {accion.etiqueta}
            </label>
          ))}
        </div>
      ))}
    </div>
  );

  return (
    <div id={id || 'miembros-view'} className="space-y-6">
      {confirmDialog}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Miembros del equipo</h1>
          <p className="text-xs text-txt-secondary">
            {perfil.empresaNombre ? `Personas con acceso a ${perfil.empresaNombre}.` : 'Personas con acceso a esta empresa.'}
          </p>
        </div>
        {puedeCrear && (
          <button type="button" onClick={() => setCreando(true)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-dark">
            <Plus className="h-4 w-4" /> Agregar miembro
          </button>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{error}</p>
        </div>
      )}

      {/* ── Plantillas de roles ── */}
      {puedeGestionar && (
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setMostrarPlantillas(v => !v)}
            className="flex w-full items-center justify-between px-5 py-4 text-left"
          >
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary" />
              <span className="text-sm font-bold text-txt-primary">Plantillas de roles</span>
              {plantillas.length > 0 && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">{plantillas.length}</span>
              )}
            </div>
            {mostrarPlantillas ? <ChevronUp className="h-4 w-4 text-txt-secondary" /> : <ChevronDown className="h-4 w-4 text-txt-secondary" />}
          </button>

          {mostrarPlantillas && (
            <div className="border-t border-gray-100 px-5 pb-5 pt-4 space-y-4">
              <p className="text-xs text-txt-secondary">Define conjuntos de permisos reutilizables. Al asignar una plantilla a un empleado se cargan sus permisos como punto de partida — puedes ajustarlos individualmente después.</p>

              {plantillas.length === 0 ? (
                <p className="text-xs text-txt-secondary italic">No hay plantillas todavía.</p>
              ) : (
                <div className="divide-y divide-gray-100 rounded-lg border border-gray-100">
                  {plantillas.map(p => (
                    <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-txt-primary">{p.nombre}</p>
                        <p className="text-xs text-txt-secondary">{p.permisos.length} permiso{p.permisos.length === 1 ? '' : 's'}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" onClick={() => abrirEditarPlantilla(p)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors">
                          <Pencil className="h-3.5 w-3.5" /> Editar
                        </button>
                        <button type="button" onClick={() => handleEliminarPlantilla(p)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10 transition-colors">
                          <Trash2 className="h-3.5 w-3.5" /> Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button type="button" onClick={abrirCrearPlantilla} className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5 transition-colors">
                <Plus className="h-3.5 w-3.5" /> Nueva plantilla
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Lista de miembros ── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        {cargando ? (
          <p className="p-6 text-xs text-txt-secondary">Cargando…</p>
        ) : miembros.length === 0 ? (
          <p className="p-6 text-xs text-txt-secondary">No hay miembros registrados todavía.</p>
        ) : (
          miembros.map(m => {
            const plantillaNombreM = m.rol_plantilla_id ? plantillas.find(p => p.id === m.rol_plantilla_id)?.nombre : null;
            return (
              <div key={m.id} className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 bg-primary/10 text-primary-dark rounded-lg shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-txt-primary truncate">{m.email}</p>
                    <p className="text-xs text-txt-secondary">
                      {m.rol === 'dueño'
                        ? 'Dueño · acceso total'
                        : [
                            plantillaNombreM ? `Rol: ${plantillaNombreM}` : 'Empleado',
                            `${m.permisos.length} permiso${m.permisos.length === 1 ? '' : 's'}`,
                            m.alcance_datos === 'propio' ? 'solo propios' : null,
                          ].filter(Boolean).join(' · ')}
                      {m.estado === 'Inactivo' && ' · inactivo'}
                    </p>
                  </div>
                </div>
                {puedeGestionar && (perfil.rol === 'dueño' || (m.rol === 'empleado' && m.email !== perfil.email)) && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button type="button" onClick={() => abrirEdicion(m)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors">
                      <ShieldCheck className="w-3.5 h-3.5" /> Gestionar
                    </button>
                    {m.estado === 'Activo' && (
                      <button type="button" onClick={() => handleDesactivar(m)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10 transition-colors">
                        <UserX className="w-3.5 h-3.5" /> Desactivar
                      </button>
                    )}
                    {m.estado === 'Inactivo' && (
                      <button type="button" onClick={() => handleReactivar(m)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-success hover:bg-success/10 transition-colors">
                        <UserCheck className="w-3.5 h-3.5" /> Reactivar
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── Modal: crear miembro ── */}
      {creando && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Agregar miembro del equipo">
          <div ref={crearModalRef} className="my-3 bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-gray-100 flex flex-col max-h-[calc(100dvh-1.5rem)] sm:my-0 sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <div>
                <h2 className="text-base font-bold text-txt-primary">Agregar miembro</h2>
                <p className="text-xs text-txt-secondary">Crea su acceso y decide qué puede hacer en la app.</p>
              </div>
              <button type="button" disabled={guardandoNuevo} onClick={cerrarCreacion} className="text-txt-secondary hover:text-txt-primary font-semibold text-lg" aria-label="Cerrar">×</button>
            </div>
            <form onSubmit={handleCrear} noValidate className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              {error && <p role="alert" className="text-sm text-danger">{error}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-semibold text-txt-secondary">Correo electrónico</span>
                  <input type="email" required autoFocus value={nuevoEmail} onChange={e => setNuevoEmail(e.target.value)} placeholder="persona@empresa.com" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary" />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-txt-secondary">Contraseña temporal</span>
                  <input type="password" required minLength={8} maxLength={128} value={nuevaPassword} onChange={e => setNuevaPassword(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary" />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-txt-secondary">Confirmar contraseña</span>
                  <input type="password" required minLength={8} maxLength={128} value={nuevaPasswordConfirmacion} onChange={e => setNuevaPasswordConfirmacion(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary" />
                </label>
              </div>
              <p className="text-xs text-txt-secondary">La persona deberá cambiar su contraseña temporal al iniciar sesión.</p>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-txt-secondary">Rol</span>
                <select value={nuevoRol} onChange={e => setNuevoRol(e.target.value as 'dueño' | 'empleado')} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary">
                  <option value="empleado">Empleado</option>
                  <option value="dueño">Dueño (acceso total)</option>
                </select>
              </label>
              {nuevoRol === 'dueño' ? (
                <p className="text-xs text-txt-secondary">Tendrá acceso total a esta empresa y podrá administrar su equipo.</p>
              ) : <>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-txt-secondary">Alcance de datos</span>
                  <select value={nuevoAlcance} onChange={e => setNuevoAlcance(e.target.value as 'empresa' | 'propio')} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary">
                    <option value="empresa">Toda la empresa</option>
                    <option value="propio">Solo sus propios registros</option>
                  </select>
                </label>
                <SelectorPlantilla value={nuevaPlantilla} onChange={aplicarPlantillaEnNuevo} />
                <div>
                  <h3 className="text-sm font-bold text-txt-primary">Permisos del empleado</h3>
                  <p className="mb-3 text-xs text-txt-secondary">Marca únicamente las funciones que podrá consultar o modificar.</p>
                  <CheckboxesPermisos activos={nuevosPermisos} onToggle={toggleNuevoPermiso} />
                </div>
              </>}
              </div>
              <div className="shrink-0 border-t border-gray-100 bg-white px-5 py-4 sm:px-6 flex items-center justify-end gap-3">
                <button type="button" disabled={guardandoNuevo} onClick={cerrarCreacion} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50">Cancelar</button>
                <button type="submit" disabled={guardandoNuevo} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow disabled:opacity-60">
                  {guardandoNuevo ? 'Creando…' : 'Crear miembro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: editar miembro ── */}
      {editando && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Gestionar miembro del equipo">
          <div ref={editarModalRef} className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex flex-col my-4 sm:my-0 max-h-[calc(100dvh-2rem)] overflow-hidden sm:max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <h2 className="text-base font-bold text-txt-primary">Gestionar a {editando.email}</h2>
              <button type="button" onClick={() => setEditando(null)} className="text-txt-secondary hover:text-txt-primary font-semibold text-lg" aria-label="Cerrar">×</button>
            </div>
            <div className="min-h-0 flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto">
              {perfil.rol === 'dueño' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-txt-secondary">Rol</span>
                  <select value={rolEdit} onChange={e => setRolEdit(e.target.value as 'dueño' | 'empleado')} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary">
                    <option value="empleado">Empleado</option>
                    <option value="dueño">Dueño (acceso total)</option>
                  </select>
                  <p className="text-[11px] text-txt-secondary">Promover a otro dueño permite transferir posteriormente la propiedad sin dejar la empresa sin responsable.</p>
                </label>
              )}
              {rolEdit === 'empleado' && perfil.rol === 'dueño' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-txt-secondary">Alcance de datos</span>
                  <select value={alcanceEdit} onChange={e => setAlcanceEdit(e.target.value as 'empresa' | 'propio')} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary">
                    <option value="empresa">Toda la empresa</option>
                    <option value="propio">Solo sus propios registros</option>
                  </select>
                  <p className="text-[11px] text-txt-secondary">Controla si este empleado ve los registros de todos o únicamente los que él mismo creó.</p>
                </label>
              )}
              {rolEdit === 'empleado' && <>
                <SelectorPlantilla value={plantillaEdit} onChange={aplicarPlantillaEnEdit} />
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {Object.entries(CATALOGO_PERMISOS).map(([modulo, def]) => (
                    <div key={modulo} className="space-y-1">
                      <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">{def.etiqueta}</p>
                      {def.acciones.map(accion => (
                        <label key={accion.clave} className="flex items-center gap-1.5 text-xs text-txt-primary">
                          <input type="checkbox" checked={permisosEdit.includes(accion.clave)} onChange={() => togglePermiso(accion.clave)} />
                          {accion.etiqueta}
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              </>}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setEditando(null)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50 transition-colors">Cancelar</button>
                <button type="button" onClick={handleGuardar} disabled={guardando} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors disabled:opacity-60">
                  {guardando ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: crear / editar plantilla ── */}
      {(creandoPlantilla || !!editandoPlantilla) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Plantilla de rol">
          <div ref={plantillaModalRef} className="my-3 bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-gray-100 flex flex-col max-h-[calc(100dvh-1.5rem)] sm:my-0 sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <div>
                <h2 className="text-base font-bold text-txt-primary">
                  {editandoPlantilla ? `Editar plantilla "${editandoPlantilla.nombre}"` : 'Nueva plantilla de rol'}
                </h2>
                <p className="text-xs text-txt-secondary">Define un conjunto de permisos reutilizable para tu equipo.</p>
              </div>
              <button type="button" disabled={guardandoPlantilla} onClick={cerrarModalPlantilla} className="text-txt-secondary hover:text-txt-primary font-semibold text-lg" aria-label="Cerrar">×</button>
            </div>
            <form onSubmit={handleGuardarPlantilla} className="min-h-0 flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-txt-secondary">Nombre del rol</span>
                <input
                  type="text"
                  required
                  autoFocus
                  maxLength={60}
                  value={plantillaNombre}
                  onChange={e => setPlantillaNombre(e.target.value)}
                  placeholder="Ej: Vendedor, Cajero, Almacenista…"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-txt-primary"
                />
              </label>
              <div>
                <h3 className="text-sm font-bold text-txt-primary">Permisos de esta plantilla</h3>
                <p className="mb-3 text-xs text-txt-secondary">Los empleados con este rol verán solo lo que marques aquí.</p>
                <CheckboxesPermisos activos={plantillaPermisos} onToggle={togglePlantillaPermiso} />
              </div>
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button type="button" disabled={guardandoPlantilla} onClick={cerrarModalPlantilla} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50">Cancelar</button>
                <button type="submit" disabled={guardandoPlantilla || !plantillaNombre.trim()} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow disabled:opacity-60">
                  {guardandoPlantilla ? 'Guardando…' : editandoPlantilla ? 'Guardar cambios' : 'Crear plantilla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
