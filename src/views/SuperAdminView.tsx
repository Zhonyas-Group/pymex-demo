/**
 * Panel super-admin (Fase 1 SaaS): alta de usuarios y empresas, y gestión de
 * membresías de CUALQUIER empresa. Solo lo ve un usuario listado en
 * `super_administradores` (ver App.tsx) — las políticas RLS de
 * empresa_miembros ya le dan acceso total (empresa_miembros_super_admin_todo
 * en multiempresa_rls.sql), así que editar/desactivar miembros de otra
 * empresa funciona igual que en MiembrosView.tsx (el equivalente para un
 * dueño gestionando su propia empresa), solo que aquí sin restricción de
 * empresa_id. "Crear usuario" reemplaza el paso manual de
 * scripts/create-user.ts.
 */

import React, { useEffect, useState } from 'react';
import { Plus, Building2, Users, AlertTriangle, Mail, UserPlus, ShieldCheck, UserX, Link2, KeyRound, History, Headphones } from 'lucide-react';
import { Empresa, EmpresaMiembro, RegistroAuditoria, UsuarioPlataforma } from '../types';
import { StorageManager } from '../data';
import { CATALOGO_PERMISOS } from '../permissions';
import DataTable, { ColumnDef } from '../components/DataTable';
import SearchSelect from '../components/SearchSelect';
import { esRutaReservada } from '../utils/rutasReservadas';
import { useConfirm } from '../components/ConfirmDialog';
import PrivacidadSoportePanel from '../components/PrivacidadSoportePanel';
import { useModalDialog } from '../hooks/useModalDialog';

function slugify(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '') // quita acentos (marcas diacríticas combinantes, tras normalize('NFD'))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function SuperAdminView({ id }: { id?: string }) {
  const { confirm, confirmDialog } = useConfirm();
  const [pestana, setPestana] = useState<'empresas' | 'usuarios' | 'auditoria' | 'soporte'>('empresas');
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarEmpresas = async () => {
    setCargando(true);
    try {
      setEmpresas(await StorageManager.getEmpresas());
      setError(null);
    } catch {
      setError('No se pudieron cargar las empresas.');
    } finally {
      setCargando(false);
    }
  };

  // --- Directorio de usuarios (todos los logins, con o sin empresa) --------
  const [usuarios, setUsuarios] = useState<UsuarioPlataforma[]>([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);
  const [errorUsuarios, setErrorUsuarios] = useState<string | null>(null);
  const [auditoria, setAuditoria] = useState<RegistroAuditoria[]>([]);
  const [cargandoAuditoria, setCargandoAuditoria] = useState(true);
  const [errorAuditoria, setErrorAuditoria] = useState<string | null>(null);
  const [soporteEmpresaId, setSoporteEmpresaId] = useState<number | ''>('');

  const cargarUsuarios = async () => {
    setCargandoUsuarios(true);
    try {
      setUsuarios(await StorageManager.getUsuarios());
      setErrorUsuarios(null);
    } catch {
      setErrorUsuarios('No se pudieron cargar los usuarios.');
    } finally {
      setCargandoUsuarios(false);
    }
  };

  const cargarAuditoria = async () => {
    setCargandoAuditoria(true);
    try {
      setAuditoria(await StorageManager.getAuditoria());
      setErrorAuditoria(null);
    } catch {
      setErrorAuditoria('No se pudo cargar el historial de auditoría.');
    } finally {
      setCargandoAuditoria(false);
    }
  };

  useEffect(() => {
    cargarEmpresas();
    cargarUsuarios();
    cargarAuditoria();
  }, []);

  // --- Crear empresa + dueño -------------------------------------------------
  const [isCrearOpen, setIsCrearOpen] = useState(false);
  const [formNombre, setFormNombre] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [slugTocado, setSlugTocado] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const handleOpenCrear = () => {
    setFormNombre('');
    setFormSlug('');
    setFormEmail('');
    setSlugTocado(false);
    setFormError(null);
    setIsCrearOpen(true);
  };

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formNombre.trim() || !formSlug.trim() || !formEmail.trim()) {
      setFormError('Nombre, identificador (slug) y correo del dueño son obligatorios.');
      return;
    }
    if (esRutaReservada(formSlug.trim())) {
      setFormError(`"${formSlug.trim()}" es una ruta reservada del panel; elige otro identificador.`);
      return;
    }
    setGuardando(true);
    const { error: err } = await StorageManager.crearEmpresaConDueno({
      nombre: formNombre.trim(),
      slug: formSlug.trim(),
      email: formEmail.trim()
    });
    setGuardando(false);
    if (err) {
      setFormError(err);
      return;
    }
    setIsCrearOpen(false);
    cargarEmpresas();
  };

  // --- Gestionar miembros de una empresa -------------------------------------
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState<Empresa | null>(null);
  const [miembros, setMiembros] = useState<EmpresaMiembro[]>([]);
  const [cargandoMiembros, setCargandoMiembros] = useState(false);

  const abrirMiembros = async (empresa: Empresa) => {
    setEmpresaSeleccionada(empresa);
    setCargandoMiembros(true);
    try {
      setMiembros(await StorageManager.getMiembros(empresa.id));
    } finally {
      setCargandoMiembros(false);
    }
  };

  const [nuevoEmail, setNuevoEmail] = useState('');
  const [nuevoRol, setNuevoRol] = useState<'dueño' | 'empleado'>('empleado');
  const [nuevosPermisos, setNuevosPermisos] = useState<string[]>([]);
  const [errorMiembro, setErrorMiembro] = useState<string | null>(null);
  const [guardandoMiembro, setGuardandoMiembro] = useState(false);

  const togglePermiso = (clave: string) => {
    setNuevosPermisos(prev => (prev.includes(clave) ? prev.filter(p => p !== clave) : [...prev, clave]));
  };

  const handleAgregarMiembro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empresaSeleccionada) return;
    setErrorMiembro(null);
    if (!nuevoEmail.trim()) {
      setErrorMiembro('El correo es obligatorio.');
      return;
    }
    setGuardandoMiembro(true);
    const { error: err } = await StorageManager.agregarMiembro({
      empresaId: empresaSeleccionada.id,
      email: nuevoEmail.trim(),
      rol: nuevoRol,
      permisos: nuevosPermisos
    });
    setGuardandoMiembro(false);
    if (err) {
      setErrorMiembro(err);
      return;
    }
    setNuevoEmail('');
    setNuevoRol('empleado');
    setNuevosPermisos([]);
    setMiembros(await StorageManager.getMiembros(empresaSeleccionada.id));
    cargarEmpresas();
    cargarUsuarios();
  };

  // --- Editar permisos / desactivar un miembro (cualquier empresa) ----------
  const [editandoMiembro, setEditandoMiembro] = useState<EmpresaMiembro | null>(null);
  const [permisosEdit, setPermisosEdit] = useState<string[]>([]);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);

  const abrirEdicionMiembro = (m: EmpresaMiembro) => {
    setEditandoMiembro(m);
    setPermisosEdit(m.permisos);
  };

  const togglePermisoEdit = (clave: string) => {
    setPermisosEdit(prev => (prev.includes(clave) ? prev.filter(p => p !== clave) : [...prev, clave]));
  };

  const handleGuardarPermisos = async () => {
    if (!editandoMiembro || !empresaSeleccionada) return;
    setGuardandoEdicion(true);
    try {
      await StorageManager.actualizarPermisosMiembro(editandoMiembro.id, permisosEdit);
      setEditandoMiembro(null);
      setMiembros(await StorageManager.getMiembros(empresaSeleccionada.id));
    } finally {
      setGuardandoEdicion(false);
    }
  };

  const handleDesactivarMiembro = async (m: EmpresaMiembro) => {
    if (!empresaSeleccionada) return;
    const ok = await confirm({
      title: 'Desactivar miembro',
      message: <>¿Seguro que deseas desactivar a <strong className="text-txt-primary">{m.email}</strong>? Perderá acceso al panel de inmediato.</>,
      confirmLabel: 'Desactivar',
      tone: 'danger'
    });
    if (!ok) return;
    await StorageManager.desactivarMiembro(m.id);
    setMiembros(await StorageManager.getMiembros(empresaSeleccionada.id));
    cargarEmpresas();
    cargarUsuarios();
  };

  // --- Crear usuario (auth.users) --------------------------------------------
  const [isCrearUsuarioOpen, setIsCrearUsuarioOpen] = useState(false);
  const [usuarioEmail, setUsuarioEmail] = useState('');
  const [usuarioPassword, setUsuarioPassword] = useState('');
  const [usuarioError, setUsuarioError] = useState<string | null>(null);
  const [usuarioOk, setUsuarioOk] = useState<string | null>(null);
  const [creandoUsuario, setCreandoUsuario] = useState(false);

  const handleOpenCrearUsuario = () => {
    setUsuarioEmail('');
    setUsuarioPassword('');
    setUsuarioError(null);
    setUsuarioOk(null);
    setIsCrearUsuarioOpen(true);
  };

  const handleCrearUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    setUsuarioError(null);
    setUsuarioOk(null);
    if (!usuarioEmail.trim() || !usuarioPassword) {
      setUsuarioError('Correo y contraseña son obligatorios.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuarioEmail.trim())) {
      setUsuarioError('El formato del correo electrónico no es válido.');
      return;
    }
    if (usuarioPassword.length < 8) {
      setUsuarioError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setCreandoUsuario(true);
    const { error: err } = await StorageManager.crearUsuario({ email: usuarioEmail, password: usuarioPassword });
    setCreandoUsuario(false);
    if (err) {
      setUsuarioError(err);
      return;
    }
    setUsuarioOk(`Usuario "${usuarioEmail.trim()}" creado con contraseña temporal. Deberá reemplazarla al iniciar sesión.`);
    setUsuarioEmail('');
    setUsuarioPassword('');
    cargarUsuarios();
  };

  // --- Asignar un usuario sin empresa a una empresa existente ---------------
  const [asignando, setAsignando] = useState<UsuarioPlataforma | null>(null);
  const [asignarEmpresaId, setAsignarEmpresaId] = useState<number | ''>('');
  const [asignarRol, setAsignarRol] = useState<'dueño' | 'empleado'>('empleado');
  const [asignarPermisos, setAsignarPermisos] = useState<string[]>([]);
  const [asignarError, setAsignarError] = useState<string | null>(null);
  const [guardandoAsignacion, setGuardandoAsignacion] = useState(false);

  const [passwordUsuario, setPasswordUsuario] = useState<UsuarioPlataforma | null>(null);
  const [passwordNueva, setPasswordNueva] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordGuardando, setPasswordGuardando] = useState(false);

  const cerrarCrearEmpresa = () => {
    if (!guardando) setIsCrearOpen(false);
  };
  const cerrarMiembros = () => {
    if (!guardandoMiembro) setEmpresaSeleccionada(null);
  };
  const cerrarEdicionMiembro = () => {
    if (!guardandoEdicion) setEditandoMiembro(null);
  };
  const cerrarCrearUsuario = () => {
    if (!creandoUsuario) setIsCrearUsuarioOpen(false);
  };
  const cerrarPassword = () => {
    if (!passwordGuardando) setPasswordUsuario(null);
  };
  const cerrarAsignacion = () => {
    if (!guardandoAsignacion) setAsignando(null);
  };

  const { dialogRef: crearEmpresaDialogRef } = useModalDialog<HTMLDivElement>(cerrarCrearEmpresa, isCrearOpen, !guardando);
  const { dialogRef: miembrosDialogRef } = useModalDialog<HTMLDivElement>(
    cerrarMiembros,
    Boolean(empresaSeleccionada) && !editandoMiembro,
    !guardandoMiembro
  );
  const { dialogRef: editarMiembroDialogRef } = useModalDialog<HTMLDivElement>(cerrarEdicionMiembro, Boolean(editandoMiembro), !guardandoEdicion);
  const { dialogRef: crearUsuarioDialogRef } = useModalDialog<HTMLDivElement>(cerrarCrearUsuario, isCrearUsuarioOpen, !creandoUsuario);
  const { dialogRef: passwordDialogRef } = useModalDialog<HTMLFormElement>(cerrarPassword, Boolean(passwordUsuario), !passwordGuardando);
  const { dialogRef: asignacionDialogRef } = useModalDialog<HTMLDivElement>(cerrarAsignacion, Boolean(asignando), !guardandoAsignacion);

  const abrirPassword = (usuario: UsuarioPlataforma) => {
    setPasswordUsuario(usuario);
    setPasswordNueva('');
    setPasswordError(null);
  };

  const generarPassword = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    setPasswordNueva(Array.from(bytes, value => chars[value % chars.length]).join(''));
  };

  const handleRestablecerPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!passwordUsuario) return;
    if (passwordNueva.length < 8 || passwordNueva.length > 128) {
      setPasswordError('La contraseña debe tener entre 8 y 128 caracteres.');
      return;
    }
    setPasswordGuardando(true);
    const { error: resetError } = await StorageManager.restablecerPasswordUsuario(passwordUsuario.id, passwordNueva);
    setPasswordGuardando(false);
    if (resetError) {
      setPasswordError(resetError);
      return;
    }
    setPasswordUsuario(null);
    setPasswordNueva('');
    await cargarUsuarios();
  };

  const abrirAsignar = (u: UsuarioPlataforma) => {
    setAsignando(u);
    setAsignarEmpresaId('');
    setAsignarRol('empleado');
    setAsignarPermisos([]);
    setAsignarError(null);
  };

  const toggleAsignarPermiso = (clave: string) => {
    setAsignarPermisos(prev => (prev.includes(clave) ? prev.filter(p => p !== clave) : [...prev, clave]));
  };

  const handleAsignar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asignando) return;
    setAsignarError(null);
    if (asignarEmpresaId === '') {
      setAsignarError('Elige a qué empresa asignarlo.');
      return;
    }
    setGuardandoAsignacion(true);
    const { error: err } = await StorageManager.agregarMiembro({
      empresaId: asignarEmpresaId,
      email: asignando.email,
      rol: asignarRol,
      permisos: asignarPermisos
    });
    setGuardandoAsignacion(false);
    if (err) {
      setAsignarError(err);
      return;
    }
    setAsignando(null);
    cargarUsuarios();
    cargarEmpresas();
  };

  const handleCambiarEstadoEmpresa = async (empresa: Empresa) => {
    const nuevoEstado = empresa.estado === 'Activa' ? 'Suspendida' : 'Activa';
    const ok = await confirm({
      title: nuevoEstado === 'Suspendida' ? 'Suspender empresa' : 'Reactivar empresa',
      message: nuevoEstado === 'Suspendida'
        ? <>Se cerrarán inmediatamente las sesiones de todos los miembros de <strong>{empresa.nombre}</strong> y se bloqueará su operación y vitrina pública.</>
        : <>Se restaurará el acceso de <strong>{empresa.nombre}</strong>. Sus miembros deberán iniciar sesión nuevamente.</>,
      confirmLabel: nuevoEstado === 'Suspendida' ? 'Suspender' : 'Reactivar',
      tone: nuevoEstado === 'Suspendida' ? 'danger' : 'primary',
    });
    if (!ok) return;
    try {
      await StorageManager.cambiarEstadoEmpresa(empresa.id, nuevoEstado);
      await cargarEmpresas();
      await cargarAuditoria();
    } catch {
      setError('No se pudo cambiar el estado de la empresa.');
    }
  };

  const columnas: ColumnDef<Empresa>[] = [
    {
      key: 'nombre',
      label: 'Empresa',
      render: row => (
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-primary/10 text-primary-dark rounded-lg">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-txt-primary block">{row.nombre}</span>
            <span className="text-xs text-txt-secondary font-mono">/{row.slug}</span>
          </div>
        </div>
      ),
      sortable: true
    },
    {
      key: 'estado',
      label: 'Estado',
      render: row => <span className="text-xs font-semibold text-txt-secondary">{row.estado}</span>,
      sortable: true
    },
    {
      key: 'miembrosActivos',
      label: 'Miembros',
      render: row => (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-txt-primary">
          <Users className="w-3.5 h-3.5 text-primary" />
          {row.miembrosActivos ?? 0}
        </span>
      ),
      sortable: true
    },
    {
      key: 'creado_en',
      label: 'Creada',
      render: row => <span className="text-xs text-txt-secondary">{new Date(row.creado_en).toLocaleDateString('es-DO')}</span>,
      sortable: true
    },
    {
      key: 'id',
      label: 'Control',
      render: row => (
        <button
          type="button"
          onClick={() => handleCambiarEstadoEmpresa(row)}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            row.estado === 'Activa'
              ? 'text-danger hover:bg-rose-50'
              : 'text-primary hover:bg-primary/10'
          }`}
        >
          {row.estado === 'Activa' ? 'Suspender' : 'Reactivar'}
        </button>
      )
    }
  ];

  const columnasUsuarios: ColumnDef<UsuarioPlataforma>[] = [
    {
      key: 'email',
      label: 'Correo',
      render: row => (
        <div className="flex flex-wrap items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-txt-secondary shrink-0" />
          <span className="text-sm text-txt-primary">{row.email}</span>
          {row.mustChangePassword && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Contraseña temporal</span>
          )}
        </div>
      ),
      sortable: true
    },
    {
      key: 'empresaNombre',
      label: 'Empresa',
      render: row =>
        row.empresaNombre ? (
          <div className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold text-txt-primary">{row.empresaNombre}</span>
            <span className="text-[11px] text-txt-secondary">
              ({row.rol === 'dueño' ? 'Dueño' : `Empleado${row.estadoMembresia === 'Inactivo' ? ' · inactivo' : ''}`})
            </span>
          </div>
        ) : (
          <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
            Sin asignar
          </span>
        ),
      sortable: true
    },
    {
      key: 'creadoEn',
      label: 'Creado',
      render: row => <span className="text-xs text-txt-secondary">{new Date(row.creadoEn).toLocaleDateString('es-DO')}</span>,
      sortable: true
    },
    {
      key: 'id',
      label: 'Acciones',
      render: row => (
        <div className="flex flex-wrap items-center gap-1">
        {!row.empresaNombre && (
          <button
            type="button"
            onClick={() => abrirAsignar(row)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
          >
            <Link2 className="w-3.5 h-3.5" /> Asignar a empresa
          </button>
        )}
          <button
            type="button"
            onClick={() => abrirPassword(row)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5" /> Restablecer contraseña
          </button>
        </div>
      )
    }
  ];

  const columnasAuditoria: ColumnDef<RegistroAuditoria>[] = [
    {
      key: 'creado_en',
      label: 'Fecha',
      render: row => <span className="text-xs text-txt-secondary">{new Date(row.creado_en).toLocaleString('es-DO')}</span>,
      sortable: true
    },
    {
      key: 'actor_email',
      label: 'Responsable',
      render: row => <span className="text-xs font-semibold text-txt-primary">{row.actor_email ?? row.actor_usuario_id}</span>,
      sortable: true
    },
    {
      key: 'accion',
      label: 'Acción',
      render: row => <span className="text-xs font-semibold text-primary">{row.accion}</span>,
      sortable: true
    },
    {
      key: 'objetivo_tipo',
      label: 'Objetivo',
      render: row => <span className="text-xs text-txt-secondary">{row.objetivo_tipo}{row.objetivo_id ? ` #${row.objetivo_id}` : ''}</span>
    }
  ];

  return (
    <div id={id || 'super-admin-view'} className="space-y-6">
      {confirmDialog}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Panel super-admin</h1>
          <p className="text-xs text-txt-secondary">Alta de usuarios y empresas, y gestión de sus miembros. Solo visible para operadores de la plataforma.</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenCrearUsuario}
            className="border border-primary/30 text-primary hover:bg-primary/5 text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors"
          >
            <UserPlus className="w-4 h-4" /> Crear usuario
          </button>
          <button
            type="button"
            onClick={handleOpenCrear}
            className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" /> Nueva empresa
          </button>
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-100">
        <button
          type="button"
          onClick={() => setPestana('empresas')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            pestana === 'empresas' ? 'border-primary text-primary' : 'border-transparent text-txt-secondary hover:text-txt-primary'
          }`}
        >
          Empresas
        </button>
        <button
          type="button"
          onClick={() => setPestana('usuarios')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            pestana === 'usuarios' ? 'border-primary text-primary' : 'border-transparent text-txt-secondary hover:text-txt-primary'
          }`}
        >
          Usuarios
        </button>
        <button
          type="button"
          onClick={() => { setPestana('auditoria'); cargarAuditoria(); }}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            pestana === 'auditoria' ? 'border-primary text-primary' : 'border-transparent text-txt-secondary hover:text-txt-primary'
          }`}
        >
          <span className="inline-flex items-center gap-1.5"><History className="w-3.5 h-3.5" /> Auditoría</span>
        </button>
        <button
          type="button"
          onClick={() => setPestana('soporte')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            pestana === 'soporte' ? 'border-primary text-primary' : 'border-transparent text-txt-secondary hover:text-txt-primary'
          }`}
        >
          <span className="inline-flex items-center gap-1.5"><Headphones className="w-3.5 h-3.5" /> Soporte y datos</span>
        </button>
      </div>

      {pestana === 'empresas' && error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{error}</p>
        </div>
      )}
      {pestana === 'usuarios' && errorUsuarios && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{errorUsuarios}</p>
        </div>
      )}
      {pestana === 'auditoria' && errorAuditoria && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{errorAuditoria}</p>
        </div>
      )}

      {pestana === 'empresas' ? (
        <DataTable
          columnas={columnas}
          filas={empresas}
          paginacionConfig={{ pageSize: 10 }}
          onView={abrirMiembros}
          emptyMessage={cargando ? 'Cargando…' : 'No hay empresas registradas todavía.'}
        />
      ) : pestana === 'usuarios' ? (
        <DataTable
          columnas={columnasUsuarios}
          filas={usuarios}
          paginacionConfig={{ pageSize: 10 }}
          emptyMessage={cargandoUsuarios ? 'Cargando…' : 'No hay usuarios creados todavía.'}
        />
      ) : pestana === 'auditoria' ? (
        <DataTable
          columnas={columnasAuditoria}
          filas={auditoria}
          paginacionConfig={{ pageSize: 15 }}
          emptyMessage={cargandoAuditoria ? 'Cargando…' : 'No hay operaciones auditadas todavía.'}
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-txt-secondary">Empresa que deseas auditar</label>
            <SearchSelect
              ariaLabel="Empresa para soporte"
              value={soporteEmpresaId === '' ? '' : String(soporteEmpresaId)}
              onChange={value => setSoporteEmpresaId(value ? Number(value) : '')}
              placeholder="Buscar empresa…"
              emptyLabel="Selecciona una empresa"
              options={empresas.map(empresa => ({ value: String(empresa.id), label: empresa.nombre, searchText: `${empresa.nombre} ${empresa.slug}` }))}
            />
          </div>
          {soporteEmpresaId !== '' && (() => {
            const empresa = empresas.find(item => item.id === soporteEmpresaId);
            return empresa ? <PrivacidadSoportePanel empresaId={empresa.id} empresaNombre={empresa.nombre} esSuperAdmin /> : null;
          })()}
        </div>
      )}

      {/* Crear empresa */}
      {isCrearOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="superadmin-crear-empresa-title" onMouseDown={event => { if (event.target === event.currentTarget) cerrarCrearEmpresa(); }}>
          <div ref={crearEmpresaDialogRef} className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex flex-col my-3 sm:my-0 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <h2 id="superadmin-crear-empresa-title" className="text-base font-bold text-txt-primary">Nueva empresa</h2>
              <button type="button" onClick={cerrarCrearEmpresa} disabled={guardando} className="text-txt-secondary hover:text-txt-primary font-semibold text-lg disabled:opacity-50" aria-label="Cerrar">×</button>
            </div>
            <form onSubmit={handleCrear} className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{formError}</span>
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Nombre de la empresa *</label>
                <input
                  type="text"
                  aria-label="Nombre de la empresa"
                  autoFocus
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={formNombre}
                  onChange={e => {
                    setFormNombre(e.target.value);
                    if (!slugTocado) setFormSlug(slugify(e.target.value));
                  }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Identificador (slug) *</label>
                <input
                  type="text"
                  aria-label="Identificador de la empresa"
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary font-mono focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={formSlug}
                  onChange={e => {
                    setSlugTocado(true);
                    setFormSlug(slugify(e.target.value));
                  }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Correo del dueño (ya creado con «Crear usuario») *</label>
                <input
                  type="email"
                  aria-label="Correo del dueño"
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="dueño@empresa.com"
                  value={formEmail}
                  onChange={e => setFormEmail(e.target.value)}
                />
              </div>
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button type="button" onClick={cerrarCrearEmpresa} disabled={guardando} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50 transition-colors disabled:opacity-50">Cancelar</button>
                <button type="submit" disabled={guardando} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors disabled:opacity-60">
                  {guardando ? 'Guardando…' : 'Crear empresa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Miembros de la empresa seleccionada */}
      {empresaSeleccionada && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="superadmin-miembros-title" onMouseDown={event => { if (event.target === event.currentTarget) cerrarMiembros(); }}>
          <div ref={miembrosDialogRef} className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-gray-100 flex flex-col my-4 sm:my-0 max-h-[calc(100dvh-2rem)] overflow-hidden sm:max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <h2 id="superadmin-miembros-title" className="text-base font-bold text-txt-primary flex items-center gap-2">
                <Users className="w-4 h-4" /> Miembros de {empresaSeleccionada.nombre}
              </h2>
              <button type="button" onClick={cerrarMiembros} disabled={guardandoMiembro} className="text-txt-secondary hover:text-txt-primary font-semibold text-lg disabled:opacity-50" aria-label="Cerrar">×</button>
            </div>

            <div className="min-h-0 flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto">
              <div className="space-y-2">
                {cargandoMiembros ? (
                  <p className="text-xs text-txt-secondary">Cargando…</p>
                ) : miembros.length === 0 ? (
                  <p className="text-xs text-txt-secondary">Todavía no tiene miembros.</p>
                ) : (
                  miembros.map(m => (
                    <div key={m.id} className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Mail className="w-3.5 h-3.5 text-txt-secondary shrink-0" />
                        <div className="min-w-0">
                          <span className="block text-sm text-txt-primary truncate">{m.email}</span>
                          <span className="text-[11px] font-semibold text-txt-secondary">
                            {m.rol === 'dueño' ? 'Dueño' : `Empleado${m.estado === 'Inactivo' ? ' · inactivo' : ''}`}
                          </span>
                        </div>
                      </div>
                      {m.rol === 'empleado' && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => abrirEdicionMiembro(m)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-primary hover:bg-primary/10 transition-colors"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" /> Permisos
                          </button>
                          {m.estado === 'Activo' && (
                            <button
                              type="button"
                              onClick={() => handleDesactivarMiembro(m)}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-danger hover:bg-danger/10 transition-colors"
                            >
                              <UserX className="w-3.5 h-3.5" /> Desactivar
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAgregarMiembro} className="space-y-3 border-t border-gray-100 pt-4">
                <h3 className="text-xs font-semibold text-txt-secondary uppercase tracking-wider">Agregar miembro</h3>
                {errorMiembro && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                    <span>{errorMiembro}</span>
                  </div>
                )}
                <input
                  type="email"
                  aria-label="Correo del nuevo miembro"
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="correo@empresa.com (ya creado con «Crear usuario»)"
                  value={nuevoEmail}
                  onChange={e => setNuevoEmail(e.target.value)}
                />
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-1.5 text-sm text-txt-primary">
                    <input type="radio" name="rol" checked={nuevoRol === 'empleado'} onChange={() => setNuevoRol('empleado')} /> Empleado
                  </label>
                  <label className="flex items-center gap-1.5 text-sm text-txt-primary">
                    <input type="radio" name="rol" checked={nuevoRol === 'dueño'} onChange={() => setNuevoRol('dueño')} /> Dueño
                  </label>
                </div>

                {nuevoRol === 'empleado' && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-gray-50 p-3">
                    {Object.entries(CATALOGO_PERMISOS).map(([modulo, def]) => (
                      <div key={modulo} className="space-y-1">
                        <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">{def.etiqueta}</p>
                        {def.acciones.map(accion => (
                          <label key={accion.clave} className="flex items-center gap-1.5 text-xs text-txt-primary">
                            <input
                              type="checkbox"
                              checked={nuevosPermisos.includes(accion.clave)}
                              onChange={() => togglePermiso(accion.clave)}
                            />
                            {accion.etiqueta}
                          </label>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                <button type="submit" disabled={guardandoMiembro} className="w-full px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors disabled:opacity-60">
                  {guardandoMiembro ? 'Agregando…' : 'Agregar miembro'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Editar permisos de un empleado (cualquier empresa) */}
      {editandoMiembro && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-[60] p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="superadmin-permisos-title" onMouseDown={event => { if (event.target === event.currentTarget) cerrarEdicionMiembro(); }}>
          <div ref={editarMiembroDialogRef} className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex flex-col my-4 sm:my-0 max-h-[calc(100dvh-2rem)] overflow-hidden sm:max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <h2 id="superadmin-permisos-title" className="text-base font-bold text-txt-primary">Permisos de {editandoMiembro.email}</h2>
              <button type="button" onClick={cerrarEdicionMiembro} disabled={guardandoEdicion} className="text-txt-secondary hover:text-txt-primary font-semibold text-lg disabled:opacity-50" aria-label="Cerrar">×</button>
            </div>
            <div className="min-h-0 flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {Object.entries(CATALOGO_PERMISOS).map(([modulo, def]) => (
                  <div key={modulo} className="space-y-1">
                    <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">{def.etiqueta}</p>
                    {def.acciones.map(accion => (
                      <label key={accion.clave} className="flex items-center gap-1.5 text-xs text-txt-primary">
                        <input
                          type="checkbox"
                          checked={permisosEdit.includes(accion.clave)}
                          onChange={() => togglePermisoEdit(accion.clave)}
                        />
                        {accion.etiqueta}
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button type="button" onClick={cerrarEdicionMiembro} disabled={guardandoEdicion} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50 transition-colors disabled:opacity-50">Cancelar</button>
                <button type="button" onClick={handleGuardarPermisos} disabled={guardandoEdicion} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors disabled:opacity-60">
                  {guardandoEdicion ? 'Guardando…' : 'Guardar permisos'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Crear usuario (auth.users) */}
      {isCrearUsuarioOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="superadmin-crear-usuario-title" onMouseDown={event => { if (event.target === event.currentTarget) cerrarCrearUsuario(); }}>
          <div ref={crearUsuarioDialogRef} className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex flex-col my-3 sm:my-0 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <h2 id="superadmin-crear-usuario-title" className="text-base font-bold text-txt-primary">Crear usuario</h2>
              <button type="button" onClick={cerrarCrearUsuario} disabled={creandoUsuario} className="text-txt-secondary hover:text-txt-primary font-semibold text-lg disabled:opacity-50" aria-label="Cerrar">×</button>
            </div>
            <form onSubmit={handleCrearUsuario} noValidate className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
              <p className="text-xs text-txt-secondary">
                Crea el correo y una contraseña temporal. El usuario deberá reemplazarla al iniciar sesión; después puedes asignarlo como dueño o empleado.
              </p>
              {usuarioError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{usuarioError}</span>
                </div>
              )}
              {usuarioOk && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs">
                  {usuarioOk}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Correo *</label>
                <input
                  type="email"
                  aria-label="Correo del usuario"
                  autoFocus
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="correo@empresa.com"
                  value={usuarioEmail}
                  onChange={e => setUsuarioEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Contraseña temporal *</label>
                <input
                  type="password"
                  aria-label="Contraseña del usuario"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary font-mono focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Mínimo 8 caracteres"
                  value={usuarioPassword}
                  onChange={e => setUsuarioPassword(e.target.value)}
                />
              </div>
              </div>
              <div className="shrink-0 border-t border-gray-100 bg-white px-5 py-4 sm:px-6 flex items-center justify-end gap-3">
                <button type="button" onClick={cerrarCrearUsuario} disabled={creandoUsuario} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50 transition-colors disabled:opacity-50">Cerrar</button>
                <button type="submit" disabled={creandoUsuario} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors disabled:opacity-60">
                  {creandoUsuario ? 'Creando…' : 'Crear usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {passwordUsuario && (
        <div className="fixed inset-0 z-[70] flex items-start sm:items-center justify-center bg-black/40 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="superadmin-password-title" onMouseDown={event => { if (event.target === event.currentTarget) cerrarPassword(); }}>
          <form ref={passwordDialogRef} onSubmit={handleRestablecerPassword} className="my-3 max-h-[calc(100dvh-1.5rem)] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-gray-100 bg-white p-5 shadow-xl sm:my-0 sm:max-h-[calc(100dvh-2rem)] sm:p-6">
            <div>
              <h2 id="superadmin-password-title" className="text-base font-bold text-txt-primary">Restablecer contraseña</h2>
              <p className="mt-1 text-xs text-txt-secondary">Usuario: {passwordUsuario.email}. Sus sesiones se cerrarán y deberá reemplazar esta contraseña temporal al volver a entrar.</p>
            </div>
            {passwordError && <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{passwordError}</p>}
            <div className="flex gap-2">
              <input type="text" aria-label="Contraseña temporal" value={passwordNueva} onChange={(event) => setPasswordNueva(event.target.value)} minLength={8} maxLength={128} required className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2.5 font-mono text-sm" placeholder="Contraseña temporal" />
              <button type="button" onClick={generarPassword} className="rounded-lg border border-primary/30 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5">Generar</button>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={cerrarPassword} disabled={passwordGuardando} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-txt-secondary disabled:opacity-50">Cancelar</button>
              <button type="submit" disabled={passwordGuardando} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{passwordGuardando ? 'Guardando…' : 'Guardar contraseña'}</button>
            </div>
          </form>
        </div>
      )}

      {/* Asignar un usuario sin empresa a una empresa existente */}
      {asignando && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="superadmin-asignar-title" onMouseDown={event => { if (event.target === event.currentTarget) cerrarAsignacion(); }}>
          <div ref={asignacionDialogRef} className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex flex-col my-4 sm:my-0 max-h-[calc(100dvh-2rem)] overflow-hidden sm:max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl shrink-0">
              <h2 id="superadmin-asignar-title" className="text-base font-bold text-txt-primary">Asignar a {asignando.email}</h2>
              <button type="button" onClick={cerrarAsignacion} disabled={guardandoAsignacion} className="text-txt-secondary hover:text-txt-primary font-semibold text-lg disabled:opacity-50" aria-label="Cerrar">×</button>
            </div>
            <form onSubmit={handleAsignar} className="min-h-0 flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto">
              {asignarError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{asignarError}</span>
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Empresa *</label>
                <SearchSelect
                  ariaLabel="Empresa de destino"
                  value={asignarEmpresaId === '' ? '' : String(asignarEmpresaId)}
                  onChange={value => setAsignarEmpresaId(value === '' ? '' : Number(value))}
                  placeholder="Buscar empresa…"
                  emptyLabel="Elige una empresa"
                  options={empresas.map(emp => ({ value: String(emp.id), label: emp.nombre, searchText: `${emp.nombre} ${emp.slug}` }))}
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1.5 text-sm text-txt-primary">
                  <input type="radio" name="asignar-rol" checked={asignarRol === 'empleado'} onChange={() => setAsignarRol('empleado')} /> Empleado
                </label>
                <label className="flex items-center gap-1.5 text-sm text-txt-primary">
                  <input type="radio" name="asignar-rol" checked={asignarRol === 'dueño'} onChange={() => setAsignarRol('dueño')} /> Dueño
                </label>
              </div>
              {asignarRol === 'empleado' && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-gray-50 p-3 max-h-64 overflow-y-auto">
                  {Object.entries(CATALOGO_PERMISOS).map(([modulo, def]) => (
                    <div key={modulo} className="space-y-1">
                      <p className="text-[11px] font-semibold text-txt-secondary uppercase tracking-wider">{def.etiqueta}</p>
                      {def.acciones.map(accion => (
                        <label key={accion.clave} className="flex items-center gap-1.5 text-xs text-txt-primary">
                          <input
                            type="checkbox"
                            checked={asignarPermisos.includes(accion.clave)}
                            onChange={() => toggleAsignarPermiso(accion.clave)}
                          />
                          {accion.etiqueta}
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button type="button" onClick={cerrarAsignacion} disabled={guardandoAsignacion} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50 transition-colors disabled:opacity-50">Cancelar</button>
                <button type="submit" disabled={guardandoAsignacion} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors disabled:opacity-60">
                  {guardandoAsignacion ? 'Guardando…' : 'Asignar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
