/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { StorageManager } from './data';
import { authClient, type Session } from './authClient';
import { Producto, Proveedor, Cliente, Entrada, Salida, Cotizacion, CotizacionDetalle, Factura, FacturaDetalle, FacturaPago, Cita, PerfilUsuario, Empresa, TemaEmpresa, Anticipo } from './types';
import { tienePermiso } from './permissions';
import { esRutaReservada, RUTAS_RESERVADAS } from './utils/rutasReservadas';
import { aplicarTemaEmpresa } from './utils/theme';

// Components & Views
import TopNavigation from './components/TopNavigation';
import SessionExpiryNotice from './components/SessionExpiryNotice';
const LoginView = lazy(() => import('./views/LoginView'));
const LandingView = lazy(() => import('./views/LandingView'));
const ChangePasswordView = lazy(() => import('./views/ChangePasswordView'));
const DashboardView = lazy(() => import('./views/DashboardView'));
const CajaView = lazy(() => import('./views/CajaView'));
const InventarioView = lazy(() => import('./views/InventarioView'));
const CatalogoView = lazy(() => import('./views/CatalogoView'));
const MovimientosView = lazy(() => import('./views/MovimientosView'));
const CotizacionesView = lazy(() => import('./views/CotizacionesView'));
const FacturasView = lazy(() => import('./views/FacturasView'));
const ClientesView = lazy(() => import('./views/ClientesView'));
const CitasView = lazy(() => import('./views/CitasView'));
const ProveedoresView = lazy(() => import('./views/ProveedoresView'));
const ReportesView = lazy(() => import('./views/ReportesView'));
const SuperAdminView = lazy(() => import('./views/SuperAdminView'));
const MiembrosView = lazy(() => import('./views/MiembrosView'));
const MiEmpresaView = lazy(() => import('./views/MiEmpresaView'));
const SucursalesView = lazy(() => import('./views/SucursalesView'));
import {
  clearLocalAdminSession,
  getLocalSucursalId,
  loadLocalAdminSession,
  type LocalAdminSession,
} from './utils/localAdminAuth';

/**
 * Router mínimo basado en la History API.
 * Solo reorganiza el acceso: no altera la lógica de negocio ni la autenticación.
 */
// En GitHub Pages el demo vive bajo una subruta (/pymex-demo/): el router
// trabaja con rutas lógicas ("/dashboard") y solo la URL visible lleva la base.
const BASE_RUTA = import.meta.env.BASE_URL.replace(/\/$/, '');

function rutaLogica(): string {
  const ruta = window.location.pathname;
  if (BASE_RUTA && (ruta === BASE_RUTA || ruta.startsWith(`${BASE_RUTA}/`))) {
    return ruta.slice(BASE_RUTA.length) || '/';
  }
  return ruta;
}

function useRouter() {
  const [pathname, setPathname] = useState<string>(rutaLogica);

  useEffect(() => {
    const onPop = () => setPathname(rutaLogica());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const destino = `${BASE_RUTA}${to}`;
    if (destino !== window.location.pathname) {
      if (opts?.replace) {
        window.history.replaceState({}, '', destino);
      } else {
        window.history.pushState({}, '', destino);
      }
    }
    setPathname(to);
  }, []);

  return { pathname, navigate };
}

export default function App() {
  const { pathname, navigate } = useRouter();
  const rutaPanelConocida = useMemo(() => {
    const segmento = pathname.replace(/^\//, '');
    return segmento === '' || (RUTAS_RESERVADAS as readonly string[]).includes(segmento);
  }, [pathname]);

  // Contenedor de contenido con scroll propio (overflow-y-auto). Como el router
  // reutiliza el MISMO <main> entre vistas, hay que devolver el scroll al inicio
  // en cada cambio de ruta; si no, una vista nueva se abre a la misma altura en la
  // que quedó la anterior (visible sobre todo en móvil, con el menú hamburguesa).
  const mainRef = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    // useLayoutEffect (antes del paint) evita el salto visible al re-posicionar.
    if (mainRef.current) mainRef.current.scrollTop = 0;
    // Respaldo por si el scroll estuviera a nivel de ventana en algún dispositivo.
    window.scrollTo(0, 0);
  }, [pathname]);

  // ---------------------------------------------------------------------------
  // Vitrina pública por slug de empresa (/{slug}): resuelve la ruta ANTES de
  // saber si hay sesión, porque un visitante anónimo nunca la tiene. Un slug
  // "candidato" es un solo segmento que no pisa ninguna ruta reservada del
  // panel (ver src/utils/rutasReservadas.ts). `tiendaEmpresa === undefined`
  // significa "todavía resolviendo o no aplica"; `null` significa "se resolvió
  // y no existe" (cae al flujo normal, hoy: Login).
  // ---------------------------------------------------------------------------
  const esCandidatoSlug = useMemo(() => {
    const seg = pathname.replace(/^\//, '');
    return seg !== '' && !seg.includes('/') && !esRutaReservada(seg);
  }, [pathname]);

  const [tiendaEmpresa, setTiendaEmpresa] = useState<Empresa | null | undefined>(undefined);
  const [tiendaProductos, setTiendaProductos] = useState<Producto[]>([]);
  const [tiendaError, setTiendaError] = useState(false);

  useEffect(() => {
    if (!esCandidatoSlug) {
      setTiendaEmpresa(undefined);
      setTiendaError(false);
      return;
    }
    let active = true;
    setTiendaEmpresa(undefined);
    setTiendaError(false);
    const slug = pathname.replace(/^\//, '');
    StorageManager.getEmpresaPorSlug(slug)
      .then(async (empresa) => {
        if (!active) return;
        if (!empresa) {
          setTiendaEmpresa(null);
          setTiendaProductos([]);
          return;
        }
        const prods = await StorageManager.getProductosPublicos(empresa.id);
        if (!active) return;
        setTiendaEmpresa(empresa);
        setTiendaError(false);
        setTiendaProductos(prods);
      })
      .catch((err) => {
        console.error('Error resolviendo la vitrina pública:', err);
        if (!active) return;
        setTiendaEmpresa(null);
        setTiendaProductos([]);
        setTiendaError(true);
      });
    return () => {
      active = false;
    };
  }, [esCandidatoSlug, pathname]);

  // ---------------------------------------------------------------------------
  // Autenticación: la sesión la gobierna EXCLUSIVAMENTE el servidor propio
  // (nunca se simula) — ver src/authClient.ts. Vive en sessionStorage para
  // sobrevivir recargas de esta pestaña, pero no al cerrar el navegador.
  // Antes de expirar, SessionExpiryNotice permite una renovación explícita. El
  // servidor impone además un límite absoluto de jornada; no hay refresh oculto.
  //
  // `localSession` (utils/localAdminAuth.ts) es un atajo SOLO de desarrollo,
  // detrás de VITE_ENABLE_LOCAL_ADMIN, para entrar a /admin sin credenciales
  // reales. Al no autenticar de verdad, RLS le deniega igualmente cualquier
  // lectura/escritura de negocio (no tiene `auth.uid()`) — solo sirve para
  // navegar la interfaz. Se le trata como un 'dueño' sin empresa (acceso
  // visual completo, sin datos reales).
  // ---------------------------------------------------------------------------
  const [session, setSession] = useState<Session | null>(null);
  const [localSession, setLocalSession] = useState<LocalAdminSession | null>(() => loadLocalAdminSession());
  // `authReady` evita redirigir o pintar el panel antes de conocer el estado real.
  const [authReady, setAuthReady] = useState(false);

  const [iconRailVisible, setIconRailVisible] = useState(() =>
    localStorage.getItem('pymex_icon_rail') === 'true'
  );
  const handleIconRailChange = useCallback((visible: boolean) => {
    setIconRailVisible(visible);
    localStorage.setItem('pymex_icon_rail', String(visible));
  }, []);

  useEffect(() => {
    let active = true;

    // Estado inicial: recupera únicamente la sesión de esta pestaña.
    authClient.getSession().then(({ data }) => {
      if (!active) return;
      const s = data.session;
      // Defensa extra: si la sesión recuperada ya venció, se descarta y se limpia
      // (la fuente de verdad sigue siendo el JWT emitido por el servidor).
      if (s?.expires_at && s.expires_at * 1000 <= Date.now()) {
        authClient.signOut();
        setSession(null);
      } else {
        setSession(s);
      }
      setAuthReady(true);
    });

    // Fuente única de verdad de la sesión: SIGNED_IN / SIGNED_OUT / expiración.
    const { data: authSub } = authClient.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthReady(true);
    });

    return () => {
      active = false;
      authSub.subscription.unsubscribe();
    };
  }, []);

  // ---------------------------------------------------------------------------
  // Perfil multi-tenant: empresa, rol y permisos reales del usuario autenticado
  // (StorageManager.getMiPerfil(), que lee empresa_miembros/super_administradores
  // — RLS ya los restringe a "mi propia fila"). Se resuelve en un efecto async
  // porque, a diferencia del email de la sesión, requiere una consulta.
  // ---------------------------------------------------------------------------
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [perfilReady, setPerfilReady] = useState(false);
  const [temaLocal, setTemaLocal] = useState<TemaEmpresa | null>(null);
  const [logoLocal, setLogoLocal] = useState<string | null>(null);
  const [perfilError, setPerfilError] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      setPerfil(null);
      setPerfilError(false);
      setPerfilReady(true);
      return;
    }
    if (session.must_change_password) {
      setPerfil(null);
      setPerfilError(false);
      setPerfilReady(true);
      return;
    }
    let active = true;
    setPerfilReady(false);
    setPerfilError(false);
    StorageManager.getMiPerfil()
      .then(p => {
        if (!active) return;
        setPerfil(p);
        setPerfilError(false);
        setPerfilReady(true);
      })
      .catch(err => {
        console.error('Error cargando el perfil del usuario:', err);
        if (!active) return;
        // Perfil "vacío": sesión válida pero sin empresa/permisos resueltos —
        // el guard de abajo lo trata como "sin acceso" en vez de romper la app.
        setPerfil({ email: session.user?.email ?? '', empresaId: null, empresaNombre: null, empresaLogoUrl: null, empresaTema: null, rol: null, permisos: [], esSuperAdmin: false });
        setPerfilError(true);
        setPerfilReady(true);
      });
    return () => {
      active = false;
    };
  }, [authReady, session?.user?.id, session?.must_change_password]);

  // Re-consulta el perfil sin pasar por los estados de carga (para reflejar de
  // inmediato, p. ej., un logo de empresa recién subido en MiEmpresaView).
  const refreshPerfil = useCallback(async () => {
    if (!session) return;
    try {
      setPerfil(await StorageManager.getMiPerfil());
    } catch (err) {
      console.error('Error actualizando el perfil del usuario:', err);
    }
  }, [session]);

  const perfilLocal = useMemo<PerfilUsuario | null>(() => {
    if (!localSession) return null;
    // El atajo local emula una identidad de producción según la cuenta elegida
    // (Super Admin, Dueño o Empleado), con su rol y permisos, para probar el
    // gating de navegación sin backend. Sin auth.uid() real, la API rechaza
    // toda lectura/escritura de negocio, así que solo sirve para navegar la UI.
    const empresaId = localSession.empresaId;
    const esEmpresa = empresaId != null;
    return {
      email: localSession.email,
      empresaId,
      empresaNombre: esEmpresa ? 'Empresa local' : null,
      empresaLogoUrl: logoLocal,
      empresaTema: temaLocal,
      rol: localSession.rol,
      permisos: localSession.permisos,
      esSuperAdmin: localSession.esSuperAdmin,
      sucursales: esEmpresa
        ? [
            {
              id: getLocalSucursalId(),
              empresa_id: empresaId,
              nombre: 'Sucursal principal',
              codigo: 'LOCAL',
              direccion: 'Local de desarrollo',
              estado: 'Activa',
              es_principal: true,
            },
          ]
        : undefined,
      sucursalActivaId: esEmpresa ? getLocalSucursalId() : undefined,
    };
  }, [localSession, logoLocal, temaLocal]);

  // Identidad efectiva: sesión real primero, atajo local como respaldo.
  const perfilActivo = perfil ?? perfilLocal;
  const esLocal = !perfil && Boolean(perfilLocal);

  const temaActivo = esCandidatoSlug && tiendaEmpresa
    ? tiendaEmpresa.tema ?? null
    : perfilActivo?.empresaTema ?? null;
  useEffect(() => {
    aplicarTemaEmpresa(temaActivo);
    return () => aplicarTemaEmpresa(null);
  }, [temaActivo?.primary, temaActivo?.secondary, temaActivo?.background]);
// `puede` respeta el rol y permisos del perfil activo (real o local). Para el
  // atajo local, la cuenta elige su rol/permisos y se evalúan igual que en
  // producción; `rol='dueño'` conserva el acceso total.
  const puede = useCallback(
    (permiso: string) => tienePermiso(perfilActivo?.rol, perfilActivo?.permisos, permiso),
    [perfilActivo?.rol, perfilActivo?.permisos]
  );
  const puedeVerSucursales = ['productos.ver', 'transferencias.solicitar', 'transferencias.gestionar', 'miembros.gestionar', 'empresa.editar']
    .some((permiso) => puede(permiso));
  const puedeVerCaja = ['caja.ver', 'caja.abrir', 'caja.cerrar', 'caja.aportes', 'caja.retiros']
    .some((permiso) => puede(permiso));

  // Entities State
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [salidas, setSalidas] = useState<Salida[]>([]);
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [detalles, setDetalles] = useState<CotizacionDetalle[]>([]);
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [facturaDetalles, setFacturaDetalles] = useState<FacturaDetalle[]>([]);
  const [facturaPagos, setFacturaPagos] = useState<FacturaPago[]>([]);
  const [anticipos, setAnticipos] = useState<Anticipo[]>([]);
  const [citas, setCitas] = useState<Cita[]>([]);

  // Estado de carga/errores de la base de datos (la API es asíncrona).
  const [dataError, setDataError] = useState<string | null>(null);

  const limpiarEntidades = useCallback(() => {
    setProveedores([]);
    setClientes([]);
    setProductos([]);
    setEntradas([]);
    setSalidas([]);
    setCotizaciones([]);
    setDetalles([]);
    setFacturas([]);
    setFacturaDetalles([]);
    setFacturaPagos([]);
    setAnticipos([]);
    setCitas([]);
  }, []);

  // Reload all records dynamically to trigger synchronized re-renders.
  // Lee todo en paralelo desde la API.
  const refreshData = useCallback(async () => {
    try {
      const [
        provs, clis, prods, ents, sals, cots, dets, facs, facDets, facPagos, cits, ants
      ] = await Promise.all([
        StorageManager.getProviders(),
        StorageManager.getClients(),
        StorageManager.getProductos(),
        StorageManager.getEntradas(),
        StorageManager.getSalidas(),
        StorageManager.getCotizaciones(),
        StorageManager.getCotizacionDetalles(),
        StorageManager.getFacturas(),
        StorageManager.getFacturaDetalles(),
        StorageManager.getFacturaPagos(),
        StorageManager.getCitas(),
        puede('anticipos.ver') ? StorageManager.getAnticipos() : Promise.resolve([])
      ]);
      setProveedores(provs);
      setClientes(clis);
      setProductos(prods);
      setEntradas(ents);
      setSalidas(sals);
      setCotizaciones(cots);
      setDetalles(dets);
      setFacturas(facs);
      setFacturaDetalles(facDets);
      setFacturaPagos(facPagos);
      setCitas(cits);
      setAnticipos(ants);
      setDataError(null);
    } catch (err) {
      console.error('Error cargando datos de la API:', err);
      setDataError(
        'No pudimos cargar la información. Verifica tu conexión e inténtalo nuevamente.'
      );
    }
  }, []);

  // Carga del estado de negocio, atado a la IDENTIDAD (empresa) activa, no solo
  // a si hay sesión. Se limpia primero y se recarga después, para que un logout
  // seguido de un login de OTRA empresa en la misma pestaña nunca muestre (ni
  // por un instante) los datos de la empresa anterior. Un super-admin puro (sin
  // empresa) o el atajo local (sin empresa real) no cargan nada de negocio.
  const empresaIdActiva = perfilActivo?.empresaId ?? null;
  const sucursalIdActiva = perfilActivo?.sucursalActivaId ?? null;
  useEffect(() => {
    limpiarEntidades();
    if (!perfilReady || !empresaIdActiva) return;
    refreshData();
  }, [perfilReady, empresaIdActiva, sucursalIdActiva, refreshData, limpiarEntidades]);

  const cambiarSucursalActiva = useCallback((sucursalId: number) => {
    StorageManager.setSucursalActiva(sucursalId);
    setPerfil(actual => actual ? { ...actual, sucursalActivaId: sucursalId } : actual);
  }, []);

  // Access guard: protege el área administrativa y aplica las redirecciones.
  // Espera a `authReady`/`perfilReady` para no redirigir con un estado desconocido.
  useEffect(() => {
    // La vitrina pública tiene prioridad sobre cualquier sesión: mientras se
    // resuelve un slug candidato, o si resultó ser una empresa real, este
    // guard no debe redirigir (ver el bloque de render de más abajo).
    if (esCandidatoSlug && tiendaEmpresa !== null) return;
    if (!authReady || !perfilReady) return;
    if (!perfilActivo) {
      if (pathname !== '/admin' && pathname !== '/') navigate('/admin', { replace: true });
      return;
    }
    const sinAcceso = !perfilActivo.empresaId && !perfilActivo.esSuperAdmin && !esLocal;
    if (sinAcceso) return; // pantalla dedicada "sin acceso" más abajo, cualquier ruta.
    if (pathname === '/admin' || pathname === '/') {
      navigate(perfilActivo.empresaId ? '/dashboard' : '/super', { replace: true });
    } else if (pathname === '/super' && !perfilActivo.esSuperAdmin) {
      navigate(perfilActivo.empresaId ? '/dashboard' : '/admin', { replace: true });
    }
  }, [esCandidatoSlug, tiendaEmpresa, authReady, perfilReady, perfilActivo, esLocal, pathname, navigate]);

  const navegarA = useCallback((tab: string) => {
    const destino = '/' + tab;
    if (destino === pathname) return;
    navigate(destino);
  }, [navigate, pathname]);

  // Cierre de sesión: `onAuthStateChange` limpia la sesión y el guard redirige
  // a /admin (Login).
  const handleLogout = async () => {
    localStorage.removeItem('pymex_sucursal_id');
    if (localSession) {
      clearLocalAdminSession();
      setLocalSession(null);
      setTemaLocal(null);
      setLogoLocal(null);
    }
    await authClient.signOut();
    navigate('/admin', { replace: true });
  };

  // ---------------------------------------------------------------------------
  // Vitrina pública por slug (/{slug}): tiene prioridad sobre TODO lo demás,
  // incluida una sesión de administrador activa (de otra empresa) — un
  // visitante nunca debe caer en el panel ni en el Login mientras navega una
  // tienda. No depende de authReady/perfilReady: debe funcionar para alguien
  // sin ninguna cookie ni sesión. Si el slug no resuelve a ninguna empresa
  // (`tiendaEmpresa === null`), cae al flujo normal de abajo (hoy: Login).
  // ---------------------------------------------------------------------------
  if (esCandidatoSlug && tiendaEmpresa !== null) {
    if (tiendaEmpresa === undefined) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-bg-app text-txt-secondary text-sm">
          Cargando…
        </div>
      );
    }
    const perfilVisitante: PerfilUsuario = {
      email: '',
      empresaId: tiendaEmpresa.id,
      empresaNombre: tiendaEmpresa.nombre,
      empresaLogoUrl: tiendaEmpresa.logo_url ?? null,
      empresaTema: tiendaEmpresa.tema ?? null,
      empresaDatos: tiendaEmpresa,
      rol: null,
      permisos: [],
      esSuperAdmin: false,
    };
    return (
      <div className="min-h-screen bg-bg-app px-4 py-6 md:px-8">
        <CatalogoView productos={tiendaProductos} isAdmin={false} perfil={perfilVisitante} />
      </div>
    );
  }

  if (esCandidatoSlug && tiendaEmpresa === null) {
    return (
      <div className="min-h-screen bg-bg-app px-4 py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-7 text-center shadow-sm">
          <h1 className="text-xl font-bold text-txt-primary">{tiendaError ? 'No pudimos abrir la tienda' : 'Tienda no encontrada'}</h1>
          <p className="mt-2 text-sm leading-relaxed text-txt-secondary">
            {tiendaError
              ? 'Hay un problema de conexión temporal. Inténtalo nuevamente en unos momentos.'
              : 'Revisa el enlace. Es posible que la empresa no exista o que su vitrina esté desactivada.'}
          </p>
          <button type="button" onClick={() => tiendaError ? window.location.reload() : navigate('/admin', { replace: true })} className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark">
            {tiendaError ? 'Reintentar' : 'Ir al inicio de sesión'}
          </button>
        </div>
      </div>
    );
  }

  if (!authReady || (session && !perfilReady)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-app text-txt-secondary text-sm">
        Cargando…
      </div>
    );
  }

  if (session?.must_change_password) {
    return (
      <>
        <ChangePasswordView email={session.user.email} onLogout={handleLogout} />
        <SessionExpiryNotice session={session} onLogout={handleLogout} />
      </>
    );
  }

  // ---------------------------------------------------------------------------
  // Sin identidad (ni sesión real ni atajo local): únicamente Login.
  // ---------------------------------------------------------------------------
  if (!perfilActivo) {
    if (pathname === '/') {
      return <LandingView onLogin={() => navigate('/admin')} />;
    }
    if (pathname === '/admin') {
      return <LoginView onLoginSuccess={() => setLocalSession(loadLocalAdminSession())} />;
    }
    // Redirigiendo a /admin (efecto de guardia en curso)
    return null;
  }

  if (perfilError && session) {
    return (
      <div className="min-h-screen bg-bg-app px-4 py-16">
        <SessionExpiryNotice session={session} onLogout={handleLogout} />
        <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-7 text-center shadow-sm" role="alert">
          <h1 className="text-xl font-bold text-txt-primary">No pudimos verificar tu acceso</h1>
          <p className="mt-2 text-sm leading-relaxed text-txt-secondary">Revisa tu conexión e inténtalo nuevamente. Tu sesión permanece guardada.</p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <button type="button" onClick={() => window.location.reload()} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark">Reintentar</button>
            <button type="button" onClick={handleLogout} className="rounded-full border border-gray-200 px-5 py-2.5 text-sm font-semibold text-txt-secondary hover:bg-gray-50">Cerrar sesión</button>
          </div>
        </div>
      </div>
    );
  }

  // Sesión válida, pero sin empresa asignada ni super-admin: no hay panel que mostrar.
  if (!perfilActivo.empresaId && !perfilActivo.esSuperAdmin && !esLocal) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-app px-4">
        {session && <SessionExpiryNotice session={session} onLogout={handleLogout} />}
        <div className="max-w-sm text-center space-y-3">
          <p className="text-sm font-semibold text-txt-primary">Tu cuenta no tiene acceso a ninguna empresa todavía.</p>
          <p className="text-xs text-txt-secondary">
            Contacta al administrador de tu empresa o al operador de la plataforma para que te agregue.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    );
  }

  // Sesión activa entrando a /admin o '/': redirigiendo (efecto de guardia en curso).
  if (pathname === '/admin' || pathname === '/') {
    return null;
  }

  // ---------------------------------------------------------------------------
  // Panel super-admin: gestiona empresas y sus membresías. Independiente del
  // panel de Pymex (un super-admin puede no pertenecer a ninguna empresa).
  // ---------------------------------------------------------------------------
  if (pathname === '/super') {
    if (!perfilActivo.esSuperAdmin) return null; // guard ya está redirigiendo
    return (
      <div className="flex h-dvh w-screen overflow-hidden bg-transparent relative">
        {session && <SessionExpiryNotice session={session} onLogout={handleLogout} />}
        <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
          <TopNavigation
            rutaActual="super"
            onNavigate={navegarA}
            homeRoute={perfilActivo.empresaId ? 'dashboard' : 'super'}
            onLogout={handleLogout}
            esSuperAdmin={perfilActivo.esSuperAdmin}
            puede={puede}
            tieneEmpresa={Boolean(perfilActivo.empresaId)}
            configuracionLocal={esLocal}
            sucursales={perfilActivo.sucursales}
            sucursalActivaId={perfilActivo.sucursalActivaId}
            onSucursalChange={cambiarSucursalActiva}
            iconRailVisible={iconRailVisible}
            onIconRailChange={handleIconRailChange}
          />
          <div className="flex flex-1 overflow-hidden min-h-0">
            <div className={`hidden lg:block shrink-0 transition-[width] duration-300 ${iconRailVisible ? 'w-64' : 'w-14'}`} aria-hidden="true" />
            <main ref={mainRef} className="flex-1 overflow-y-auto p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:p-5 md:pb-20 lg:p-6 w-full max-w-full">
              <SuperAdminView />
            </main>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Área administrativa autenticada (miembro de una empresa, o atajo local).
  // ---------------------------------------------------------------------------
  const rutaActual = pathname.replace(/^\//, '') || 'dashboard';

  const seccionSinPermiso = (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h1 className="text-lg font-bold text-txt-primary">Acceso restringido</h1>
      <p className="mt-1 text-sm text-txt-secondary">No tienes permiso para ver esta sección. Solicita acceso al administrador de tu empresa.</p>
    </div>
  );

  return (
    <div className="flex h-dvh w-screen overflow-hidden bg-transparent relative">
      {session && <SessionExpiryNotice session={session} onLogout={handleLogout} />}
      {/* Aviso flotante si la base de datos no responde */}
      {dataError && (
        <div className="fixed bottom-4 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-800 shadow-lg" role="alert">
          <span className="min-w-0 flex-1">{dataError}</span>
          <button type="button" onClick={refreshData} className="shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1.5 font-semibold text-rose-800 hover:bg-rose-100">Reintentar</button>
        </div>
      )}
      {/* Main viewport canvas */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Top header navigation */}
        <TopNavigation
          rutaActual={rutaActual}
          onNavigate={navegarA}
          onLogout={handleLogout}
          esSuperAdmin={perfilActivo.esSuperAdmin}
          puede={puede}
          tieneEmpresa={Boolean(perfilActivo.empresaId)}
          configuracionLocal={esLocal}
          sucursales={perfilActivo.sucursales}
          sucursalActivaId={perfilActivo.sucursalActivaId}
          onSucursalChange={cambiarSucursalActiva}
          iconRailVisible={iconRailVisible}
          onIconRailChange={handleIconRailChange}
        />

        <div className="flex flex-1 overflow-hidden min-h-0">
          <div className={`hidden lg:block shrink-0 transition-[width] duration-300 ${iconRailVisible ? 'w-64' : 'w-14'}`} aria-hidden="true" />
          {/* Dynamic page container */}
          <main ref={mainRef} className="flex-1 overflow-y-auto p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:p-5 md:pb-20 lg:p-6 w-full max-w-full">
          {rutaActual === 'dashboard' && (
            <DashboardView
              productos={productos}
              clientes={clientes}
              entradas={entradas}
              salidas={salidas}
              cotizaciones={cotizaciones}
              facturas={facturas}
              citas={citas}
              onNavigate={navegarA}
              perfil={perfilActivo}
              puede={puede}
            />
          )}

          {rutaActual === 'caja' && (
            puedeVerCaja ? <CajaView perfil={perfilActivo} puede={puede} /> : seccionSinPermiso
          )}

          {rutaActual === 'inventario' && (
            puede('productos.ver') ? (
              <InventarioView
                productos={productos}
                entradas={entradas}
                onRefreshData={refreshData}
                puede={puede}
              />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'catalogo' && (
            puede('catalogo.usar') ? (
              <CatalogoView productos={productos} insidePanel isAdmin onRefreshData={refreshData} perfil={perfilActivo} />
            ) : seccionSinPermiso
          )}

          {(rutaActual === 'entradas' || rutaActual === 'salidas') && (
            (rutaActual === 'entradas' ? puede('entradas.ver') : puede('salidas.ver')) ? (
              <MovimientosView
                rutaActual={rutaActual}
                entradas={entradas}
                salidas={salidas}
                productos={productos}
                onRefreshData={refreshData}
                onNavigate={navegarA}
                puede={puede}
              />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'cotizaciones' && (
            puede('cotizaciones.ver') ? (
              <CotizacionesView
                cotizaciones={cotizaciones}
                detalles={detalles}
                facturas={facturas}
                productos={productos}
                clientes={clientes}
                entradas={entradas}
                onRefreshData={refreshData}
                perfil={perfilActivo}
                puede={puede}
                onNavigate={navegarA}
                anticipos={anticipos}
              />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'facturas' && (
            puede('facturas.ver') ? (
              <FacturasView
                facturas={facturas}
                detalles={facturaDetalles}
                pagos={facturaPagos}
                productos={productos}
                clientes={clientes}
                entradas={entradas}
                onRefreshData={refreshData}
                perfil={perfilActivo}
                puede={puede}
                anticipos={anticipos}
                onNavigate={navegarA}
              />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'clientes' && (
            puede('clientes.ver') ? (
              <ClientesView
                clientes={clientes}
                cotizaciones={cotizaciones}
                facturas={facturas}
                onRefreshData={refreshData}
                puede={puede}
              />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'citas' && (
            puede('citas.ver') ? (
              <CitasView
                citas={citas}
                clientes={clientes}
                productos={productos}
                facturas={facturas}
                onRefreshData={refreshData}
                puede={puede}
                anticipos={anticipos}
              />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'proveedores' && (
            puede('proveedores.ver') ? (
              <ProveedoresView
                proveedores={proveedores}
                entradas={entradas}
                onRefreshData={refreshData}
                puede={puede}
              />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'reportes' && (
            puede('reportes.ver') ? (
              <ReportesView
                productos={productos}
                entradas={entradas}
                salidas={salidas}
                cotizaciones={cotizaciones}
                clientes={clientes}
                puede={puede}
              />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'miembros' && (
            puede('miembros.ver') && perfilActivo.empresaId ? (
              <MiembrosView empresaId={perfilActivo.empresaId} perfil={perfilActivo} puede={puede} />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'sucursales' && (
            perfilActivo.empresaId && puedeVerSucursales ? (
              <SucursalesView perfil={perfilActivo} productos={productos} puede={puede} onSucursalChange={cambiarSucursalActiva} onRedActualizada={refreshPerfil} />
            ) : seccionSinPermiso
          )}

          {rutaActual === 'empresa' && (
            puede('empresa.editar') && (perfilActivo.empresaId || esLocal) ? (
              <MiEmpresaView
                perfil={perfilActivo}
                clientes={clientes}
                onConfiguracionActualizada={refreshPerfil}
                onTemaLocalActualizado={esLocal ? setTemaLocal : undefined}
                onLogoLocalActualizado={esLocal ? setLogoLocal : undefined}
              />
            ) : seccionSinPermiso
          )}

          {!rutaPanelConocida && (
            <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-7 text-center shadow-sm">
              <h1 className="text-xl font-bold text-txt-primary">Página no encontrada</h1>
              <p className="mt-2 text-sm text-txt-secondary">La dirección solicitada no corresponde a una sección de Pymex.</p>
              <button type="button" onClick={() => navegarA('dashboard')} className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark">Volver al inicio</button>
            </div>
          )}
          </main>
        </div>
      </div>
    </div>
  );
}
