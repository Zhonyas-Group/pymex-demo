// Punto de entrada del demo de Pymex en GitHub Pages.
//
// Antes de montar la aplicación React (src/main.tsx, sin cambios de lógica):
//   1. abre PostgreSQL (PGlite) persistido en IndexedDB y aplica el esquema real;
//   2. arranca los routers reales de server/src sobre un Express mínimo;
//   3. intercepta fetch() hacia VITE_API_URL para que la app hable con ese backend local;
//   4. la primera vez, crea las cuentas de prueba y los datos de ejemplo.
import { Buffer } from 'buffer';
import { ENV_DEMO } from '../runtime/entorno';
import { almacenArchivosNavegador } from './archivos';
import { mostrarAvisoPestana, mostrarBarraDemo, mostrarCarga, mostrarErrorFatal } from './interfaz';

const BASE = import.meta.env.BASE_URL; // "/" en desarrollo, "/pymex-demo/" en GitHub Pages
const API_PREFIX = `${BASE}backend`;
const LOCK = 'pymex-demo-base';
const PREFIJO_BASE = 'pymex-demo';
// No empiezan por "pymex"/"app_": sobreviven a borrarSesionYPreferencias().
const CLAVE_GENERACION = 'demo-generacion';
const CLAVE_REINICIOS = 'demo-reinicios';

(globalThis as any).Buffer = Buffer;
(globalThis as any).process = { env: ENV_DEMO(new URL(API_PREFIX, location.origin).href), browser: true };

let desconectada = false;
let cerrarBase: (() => Promise<void>) | null = null;

/** La base vive en IndexedDB y solo una pestaña puede usarla: la más reciente toma el control. */
function tomarControlDeLaBase(): Promise<void> {
  if (!('locks' in navigator)) return Promise.resolve();
  return new Promise((resolve) => {
    navigator.locks
      .request(LOCK, { steal: true }, () => {
        resolve();
        return new Promise<void>(() => undefined); // se conserva mientras la pestaña viva
      })
      .catch(() => {
        desconectada = true;
        mostrarAvisoPestana();
        void cerrarBase?.().catch(() => undefined);
      });
  });
}

// Cada versión de los datos y cada "restablecer" usan una base IndexedDB con
// nombre nuevo. Así nunca hay que esperar a que se borre la anterior: un
// borrado queda en cola mientras otra pestaña la tenga abierta y bloquearía
// cualquier apertura posterior con el mismo nombre.
function generacion(): number {
  return Number(localStorage.getItem(CLAVE_GENERACION) ?? 0) || 0;
}

function nombreBase(version: string): string {
  return `${PREFIJO_BASE}-${version}-g${generacion()}`;
}

function borrarSesionYPreferencias(): void {
  sessionStorage.clear();
  for (const clave of Object.keys(localStorage)) {
    if (clave.startsWith('app_') || clave.startsWith('pymex')) localStorage.removeItem(clave);
  }
}

async function existeBase(nombre: string): Promise<boolean> {
  try {
    return (await indexedDB.databases()).some((db) => db.name === `/pglite/${nombre}`);
  } catch {
    return false;
  }
}

/** Borra en segundo plano las bases de versiones o reinicios anteriores (sin esperar). */
async function limpiarBasesAntiguas(actual: string): Promise<void> {
  try {
    for (const db of await indexedDB.databases()) {
      if (db.name?.startsWith(`/pglite/${PREFIJO_BASE}`) && db.name !== `/pglite/${actual}`) {
        indexedDB.deleteDatabase(db.name);
      }
    }
  } catch { /* navegadores sin indexedDB.databases() */ }
}

/** Pasa a una base nueva y recarga (máximo dos veces seguidas). */
async function nuevaGeneracionYRecargar(): Promise<void> {
  const intentos = Number(localStorage.getItem(CLAVE_REINICIOS) ?? 0);
  if (intentos >= 2) {
    localStorage.removeItem(CLAVE_REINICIOS);
    throw new Error('No se pudo preparar la base local del demo. Cierra las demás pestañas del demo y recarga.');
  }
  localStorage.setItem(CLAVE_REINICIOS, String(intentos + 1));
  localStorage.setItem(CLAVE_GENERACION, String(generacion() + 1));
  location.reload();
  await new Promise<never>(() => undefined);
}

export async function restablecerDemo(): Promise<void> {
  desconectada = true;
  await cerrarBase?.().catch(() => undefined);
  borrarSesionYPreferencias();
  localStorage.setItem(CLAVE_GENERACION, String(generacion() + 1));
  location.href = BASE;
}

function instalarInterceptorFetch(despachar: typeof import('../runtime/servidor').despachar): void {
  const fetchOriginal = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (url.origin !== location.origin || !url.pathname.startsWith(`${API_PREFIX}/`)) {
      return fetchOriginal(input, init);
    }
    if (desconectada) {
      return new Response(JSON.stringify({ error: { message: 'El demo está abierto en otra pestaña.' } }), {
        status: 503, headers: { 'content-type': 'application/json' },
      });
    }
    const headers: Record<string, string> = {};
    request.headers.forEach((value, key) => { headers[key] = value; });
    const body = request.method === 'GET' || request.method === 'HEAD'
      ? null
      : new Uint8Array(await request.arrayBuffer());
    const respuesta = await despachar({
      method: request.method,
      path: url.pathname.slice(API_PREFIX.length) + url.search,
      headers,
      body,
    });
    const sinCuerpo = respuesta.status === 204 || respuesta.status === 304 || request.method === 'HEAD';
    return new Response(sinCuerpo ? null : respuesta.body as BodyInit | null, {
      status: respuesta.status,
      headers: respuesta.headers,
    });
  };
}

async function registrarServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register(`${BASE}demo-sw.js`, { scope: BASE });
  } catch (error) {
    console.warn('[pymex-demo] sin service worker: las fotos subidas no se verán en <img>.', error);
  }
}

async function iniciar(): Promise<void> {
  const carga = mostrarCarga();
  await tomarControlDeLaBase();
  const swListo = registrarServiceWorker();

  carga.paso('Cargando PostgreSQL en el navegador…');
  const { abrirBaseDemo, marcarSembrado, VERSION_COMPLETA } = await import('../runtime/db');
  const { setDemoFileStore } = await import('../runtime/shims/storage');
  setDemoFileStore(almacenArchivosNavegador);

  // Una base dañada (p. ej. la pestaña se cerró mientras PGlite guardaba) puede
  // fallar o quedarse colgada al abrir: se pasa a una base nueva y se recarga.
  const nombre = nombreBase(VERSION_COMPLETA);
  const habiaDatos = await existeBase(nombre);
  let base: Awaited<ReturnType<typeof abrirBaseDemo>>;
  try {
    const apertura = abrirBaseDemo(`idb://${nombre}`);
    base = habiaDatos
      ? await Promise.race([apertura, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('La base local no respondió.')), 30_000))])
      : await apertura;
  } catch (error) {
    if (!habiaDatos) throw error;
    console.warn('[pymex-demo] base local dañada; se crea una nueva.', error);
    carga.paso('Reparando el entorno de demostración…');
    return nuevaGeneracionYRecargar();
  }
  if (base.estado === 'reiniciar') {
    // Sembrado interrumpido en una visita anterior.
    carga.paso('Reparando el entorno de demostración…');
    await base.db.close().catch(() => undefined);
    return nuevaGeneracionYRecargar();
  }
  localStorage.removeItem(CLAVE_REINICIOS);

  cerrarBase = () => base.db.close();

  carga.paso('Iniciando el servidor de Pymex…');
  const { iniciarServidorDemo, despachar } = await import('../runtime/servidor');
  await iniciarServidorDemo();

  if (base.estado === 'nueva') {
    carga.paso('Creando cuentas y datos de ejemplo…');
    const { sembrarDemo } = await import('../runtime/sembrado');
    await sembrarDemo((mensaje) => {
      if (mensaje.startsWith('(omitido)')) console.warn('[pymex-demo]', mensaje);
      else carga.paso(`${mensaje}…`);
    });
    await marcarSembrado(base.db);
  }

  instalarInterceptorFetch(despachar);
  await Promise.race([swListo, new Promise((resolve) => setTimeout(resolve, 1500))]);
  carga.cerrar();
  mostrarBarraDemo(restablecerDemo);
  await import('../../src/main.tsx');
  setTimeout(() => { void limpiarBasesAntiguas(nombre); }, 5000);
}

iniciar().catch((error) => {
  console.error('[pymex-demo] no se pudo iniciar', error);
  mostrarErrorFatal(error instanceof Error ? error.message : String(error), restablecerDemo);
});
