// Punto de entrada del demo de Pymex en GitHub Pages.
//
// Antes de montar la aplicación React (src/main.tsx, sin cambios de lógica):
//   1. abre PostgreSQL (PGlite) persistido en IndexedDB y aplica el esquema real;
//   2. arranca los routers reales de server/src sobre un Express mínimo;
//   3. intercepta fetch() hacia VITE_API_URL para que la app hable con ese backend local;
//   4. la primera vez, crea las cuentas de prueba y los datos de ejemplo.
import { Buffer } from 'buffer';
import { ENV_DEMO } from '../runtime/entorno';
import { almacenArchivosNavegador, DB_ARCHIVOS } from './archivos';
import { mostrarAvisoPestana, mostrarBarraDemo, mostrarCarga, mostrarErrorFatal } from './interfaz';

const BASE = import.meta.env.BASE_URL; // "/" en desarrollo, "/pymex-demo/" en GitHub Pages
const API_PREFIX = `${BASE}backend`;
const DATA_DIR = 'idb://pymex-demo';
const LOCK = 'pymex-demo-base';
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
      });
  });
}

async function borrarDatosLocales(): Promise<void> {
  const nombres = new Set<string>([DB_ARCHIVOS, '/pglite/pymex-demo', 'pymex-demo']);
  try {
    for (const db of await indexedDB.databases()) {
      if (db.name && db.name.includes('pymex-demo')) nombres.add(db.name);
    }
  } catch { /* navegadores sin indexedDB.databases() */ }
  await Promise.all([...nombres].map((nombre) => new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(nombre);
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  })));
  sessionStorage.clear();
  for (const clave of Object.keys(localStorage)) {
    if (clave.startsWith('app_') || clave.startsWith('pymex')) localStorage.removeItem(clave);
  }
}

async function existeBaseLocal(): Promise<boolean> {
  try {
    return (await indexedDB.databases()).some((db) => db.name?.includes('pymex-demo') && db.name !== DB_ARCHIVOS);
  } catch {
    return false;
  }
}

/**
 * Borra los datos locales y recarga. Reabrir IndexedDB en la misma página puede
 * quedar bloqueado por la conexión anterior de PGlite; tras recargar ya no existe.
 */
async function regenerarYRecargar(): Promise<void> {
  const intentos = Number(localStorage.getItem(CLAVE_REINICIOS) ?? 0);
  if (intentos >= 2) {
    localStorage.removeItem(CLAVE_REINICIOS);
    throw new Error('No se pudieron borrar los datos anteriores del demo. Cierra las demás pestañas del demo y recarga.');
  }
  localStorage.setItem(CLAVE_REINICIOS, String(intentos + 1));
  await borrarDatosLocales();
  location.reload();
  await new Promise<never>(() => undefined);
}

export async function restablecerDemo(): Promise<void> {
  desconectada = true;
  await cerrarBase?.().catch(() => undefined);
  await borrarDatosLocales();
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
  const { abrirBaseDemo, marcarSembrado } = await import('../runtime/db');
  const { setDemoFileStore } = await import('../runtime/shims/storage');
  setDemoFileStore(almacenArchivosNavegador);

  // Una base local dañada (p. ej. la pestaña se cerró mientras PGlite guardaba)
  // puede fallar o quedarse colgada al abrir: en ese caso se borra y se recarga.
  const habiaDatos = await existeBaseLocal();
  let base: Awaited<ReturnType<typeof abrirBaseDemo>>;
  try {
    const apertura = abrirBaseDemo(DATA_DIR);
    base = habiaDatos
      ? await Promise.race([apertura, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('La base local no respondió.')), 30_000))])
      : await apertura;
  } catch (error) {
    if (!habiaDatos) throw error;
    console.warn('[pymex-demo] base local dañada; se regenera.', error);
    carga.paso('Reparando el entorno de demostración…');
    return regenerarYRecargar();
  }
  if (base.estado === 'reiniciar') {
    // Datos de otra versión del demo (o un sembrado interrumpido).
    carga.paso('Actualizando el entorno de demostración…');
    await base.db.close().catch(() => undefined);
    return regenerarYRecargar();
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
}

iniciar().catch((error) => {
  console.error('[pymex-demo] no se pudo iniciar', error);
  mostrarErrorFatal(error instanceof Error ? error.message : String(error), restablecerDemo);
});
