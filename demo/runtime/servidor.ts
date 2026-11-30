// "Servidor" del demo: monta los routers reales de server/src sobre el
// sustituto de Express y atiende peticiones una por una (PGlite tiene una sola
// conexión, así que las transacciones nunca deben intercalarse).
import { createRequest, DemoResponse, json, Router, type DemoRequest, type NextFunction } from './shims/express';
import { getDemoFileStore } from './shims/storage';

export interface PeticionDemo {
  method: string;
  /** Ruta relativa a la API, con query: "/api/productos?x=1". */
  path: string;
  headers: Record<string, string>;
  body: Uint8Array | null;
}

export interface RespuestaDemo {
  status: number;
  headers: Record<string, string>;
  body: Uint8Array | string | null;
}

type App = ReturnType<typeof Router>;
let app: App | null = null;
let cola: Promise<unknown> = Promise.resolve();

export async function iniciarServidorDemo(): Promise<void> {
  if (app) return;
  const { requestContext, currentRequestId } = await import('./shims/request-context');
  const authRoutes = (await import('../../server/src/routes/auth')).default as unknown as App;
  const dataRoutes = (await import('../../server/src/routes/data')).default as unknown as App;
  const storageRoutes = (await import('../../server/src/routes/storage')).default as unknown as App;

  const servidor = Router();
  servidor.use(json());
  servidor.use(requestContext as any);

  // Equivalente a express.static('/api/storage/local') de server/src/index.ts.
  servidor.use('/api/storage/local', async (req: DemoRequest, res: DemoResponse, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') { next(); return; }
    const archivo = await getDemoFileStore().get(req.path.replace(/^\//, ''));
    if (!archivo) { res.status(404).json({ error: { message: 'Archivo no encontrado.' } }); return; }
    res.setHeader('Content-Type', archivo.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.end(archivo.bytes);
  });

  servidor.get('/health', (_req: DemoRequest, res: DemoResponse) => {
    res.json({ ok: true, database: 'ok', storage: 'ok', demo: true });
  });

  servidor.use('/api/auth', authRoutes);
  servidor.use('/api', dataRoutes);
  servidor.use('/api/storage', storageRoutes);

  // Copia del manejador central de server/src/index.ts: los RAISE EXCEPTION
  // (P0001) se reenvían tal cual porque el frontend interpreta ese texto.
  servidor.use((err: any, _req: DemoRequest, res: DemoResponse, _next: NextFunction) => {
    if (Number.isInteger(err?.status) && err.status >= 400 && err.status < 500) {
      res.status(err.status).json({ error: { message: err.message } });
      return;
    }
    if (err?.code === 'P0001' && typeof err.message === 'string') {
      res.status(400).json({ error: { message: err.message } });
      return;
    }
    console.error('[pymex-demo] error no controlado', currentRequestId(), err);
    res.status(500).json({ error: { message: 'Error interno del servidor.' } });
  });

  app = servidor;
}

async function atender(peticion: PeticionDemo): Promise<RespuestaDemo> {
  if (!app) throw new Error('El servidor del demo no está iniciado.');
  const req = createRequest({
    method: peticion.method,
    pathWithQuery: peticion.path,
    headers: peticion.headers,
    rawBody: peticion.body,
  });
  const res = new DemoResponse();
  app.handle(req, res, (err?: unknown) => {
    if (res.finished) return;
    if (err) {
      console.error('[pymex-demo] error sin manejar', err);
      res.status(500).json({ error: { message: 'Error interno del servidor.' } });
      return;
    }
    res.status(404).json({ error: { message: 'Ruta no encontrada.' } });
  });
  await res.done;
  return { status: res.statusCode, headers: res.headers, body: res.body };
}

/** Encola la petición: el demo atiende una sola a la vez. */
export function despachar(peticion: PeticionDemo): Promise<RespuestaDemo> {
  const resultado = cola.then(() => atender(peticion));
  cola = resultado.catch(() => undefined);
  return resultado;
}

/** Atajo JSON para el sembrado y las pruebas. */
export async function llamarApi<T = any>(
  method: string,
  path: string,
  options: { token?: string; body?: unknown; sucursalId?: number } = {}
): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  if (options.sucursalId) headers['x-sucursal-id'] = String(options.sucursalId);
  const respuesta = await despachar({
    method,
    path: `/api${path}`,
    headers,
    body: options.body === undefined ? null : new TextEncoder().encode(JSON.stringify(options.body)),
  });
  const texto = respuesta.body == null ? '' : typeof respuesta.body === 'string' ? respuesta.body : new TextDecoder().decode(respuesta.body);
  let datos: any = null;
  try { datos = texto ? JSON.parse(texto) : null; } catch { datos = texto; }
  if (respuesta.status >= 400) {
    const error = new Error(`${method} ${path} → ${respuesta.status}: ${datos?.error?.message ?? texto}`) as Error & { status: number };
    error.status = respuesta.status;
    throw error;
  }
  return datos as T;
}
