// Sustituto mínimo de Express para ejecutar los routers reales de server/src
// dentro del navegador. Implementa solo lo que esos routers usan: Router con
// get/post/put/patch/delete/use, parámetros `:id`, req.params/query/body/
// header(), res.status/json/send/end/setHeader, express.raw() y el manejo de
// errores con next(err).
import { Buffer } from 'buffer';

export type NextFunction = (err?: unknown) => void;
export type Handler = (req: DemoRequest, res: DemoResponse, next: NextFunction) => unknown;
export type ErrorHandler = (err: unknown, req: DemoRequest, res: DemoResponse, next: NextFunction) => unknown;

export interface DemoRequest {
  method: string;
  url: string;
  originalUrl: string;
  path: string;
  baseUrl: string;
  params: Record<string, string>;
  query: Record<string, string | string[]>;
  headers: Record<string, string>;
  body: any;
  rawBody: Uint8Array | null;
  ip: string;
  header(name: string): string | undefined;
  get(name: string): string | undefined;
  [key: string]: any;
}

type FinishListener = () => void;

export class DemoResponse {
  statusCode = 200;
  headersSent = false;
  finished = false;
  body: Uint8Array | string | null = null;
  private readonly headerMap = new Map<string, string>();
  private readonly listeners: FinishListener[] = [];
  private resolveDone!: () => void;
  readonly done: Promise<void>;

  constructor() {
    this.done = new Promise((resolve) => { this.resolveDone = resolve; });
  }

  status(code: number): this {
    this.statusCode = code;
    return this;
  }

  sendStatus(code: number): this {
    this.statusCode = code;
    return this.send(String(code));
  }

  setHeader(name: string, value: string | number): this {
    this.headerMap.set(name.toLowerCase(), String(value));
    return this;
  }

  set(name: string, value: string): this {
    return this.setHeader(name, value);
  }

  header(name: string, value: string): this {
    return this.setHeader(name, value);
  }

  getHeader(name: string): string | undefined {
    return this.headerMap.get(name.toLowerCase());
  }

  get headers(): Record<string, string> {
    return Object.fromEntries(this.headerMap);
  }

  type(value: string): this {
    return this.setHeader('content-type', value);
  }

  on(event: string, listener: FinishListener): this {
    if (event === 'finish') this.listeners.push(listener);
    return this;
  }

  json(value: unknown): this {
    if (!this.getHeader('content-type')) this.setHeader('content-type', 'application/json; charset=utf-8');
    return this.end(JSON.stringify(value));
  }

  send(value?: unknown): this {
    if (value == null) return this.end();
    if (value instanceof Uint8Array) {
      if (!this.getHeader('content-type')) this.setHeader('content-type', 'application/octet-stream');
      return this.end(value);
    }
    if (typeof value === 'object') return this.json(value);
    if (!this.getHeader('content-type')) this.setHeader('content-type', 'text/html; charset=utf-8');
    return this.end(String(value));
  }

  end(value?: Uint8Array | string): this {
    if (this.finished) return this;
    if (value != null) this.body = value;
    this.finished = true;
    this.headersSent = true;
    for (const listener of this.listeners) {
      try { listener(); } catch { /* registro opcional */ }
    }
    this.resolveDone();
    return this;
  }
}

interface Layer {
  method: string | null; // null = middleware (use)
  path: string;
  prefix: boolean;
  regex: RegExp;
  keys: string[];
  handlers: (Handler | ErrorHandler | DemoRouter)[];
}

function compilePath(path: string, prefix: boolean): { regex: RegExp; keys: string[] } {
  const keys: string[] = [];
  const normalized = path === '/' ? '' : path.replace(/\/$/, '');
  const pattern = normalized
    .split('/')
    .map((segment) => {
      if (segment.startsWith(':')) {
        keys.push(segment.slice(1));
        return '([^/]+?)';
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  const regex = prefix
    ? new RegExp(`^${pattern}(?=/|$)`, 'i')
    : new RegExp(`^${pattern}/?$`, 'i');
  return { regex, keys };
}

function isRouter(value: unknown): value is DemoRouter {
  return value instanceof DemoRouter;
}

export class DemoRouter {
  private readonly stack: Layer[] = [];

  private add(method: string | null, path: string, handlers: (Handler | ErrorHandler | DemoRouter)[]): this {
    const prefix = method === null;
    const { regex, keys } = compilePath(path, prefix);
    this.stack.push({ method, path, prefix, regex, keys, handlers: handlers.flat() as Layer['handlers'] });
    return this;
  }

  use(pathOrHandler: string | Handler | ErrorHandler | DemoRouter, ...handlers: (Handler | ErrorHandler | DemoRouter)[]): this {
    if (typeof pathOrHandler === 'string') return this.add(null, pathOrHandler, handlers);
    return this.add(null, '/', [pathOrHandler, ...handlers]);
  }

  get(path: string, ...handlers: Handler[]): this { return this.add('GET', path, handlers); }
  post(path: string, ...handlers: Handler[]): this { return this.add('POST', path, handlers); }
  put(path: string, ...handlers: Handler[]): this { return this.add('PUT', path, handlers); }
  patch(path: string, ...handlers: Handler[]): this { return this.add('PATCH', path, handlers); }
  delete(path: string, ...handlers: Handler[]): this { return this.add('DELETE', path, handlers); }

  /** Recorre la pila como Express: middlewares y rutas en orden de registro. */
  handle(req: DemoRequest, res: DemoResponse, done: NextFunction): void {
    const parentPath = req.path;
    const parentBaseUrl = req.baseUrl;
    const parentParams = req.params;
    let index = 0;

    const restore = () => {
      req.path = parentPath;
      req.baseUrl = parentBaseUrl;
      req.params = parentParams;
    };

    const next = (err?: unknown): void => {
      restore();
      if (res.finished) return;
      while (index < this.stack.length) {
        const layer = this.stack[index++];
        if (layer.method && layer.method !== req.method) continue;
        const match = layer.regex.exec(parentPath);
        if (!match) continue;
        const params: Record<string, string> = { ...parentParams };
        layer.keys.forEach((key, i) => {
          try { params[key] = decodeURIComponent(match[i + 1]); } catch { params[key] = match[i + 1]; }
        });
        req.params = params;
        if (layer.prefix) {
          const consumed = match[0];
          req.baseUrl = parentBaseUrl + consumed;
          req.path = parentPath.slice(consumed.length) || '/';
        }
        runHandlers(layer.handlers, err, next);
        return;
      }
      done(err);
    };

    const runHandlers = (handlers: Layer['handlers'], incomingErr: unknown, exit: NextFunction) => {
      let i = 0;
      const step = (err?: unknown): void => {
        if (res.finished) return;
        if (i >= handlers.length) { exit(err); return; }
        const handler = handlers[i++];
        try {
          if (isRouter(handler)) {
            if (err) { step(err); return; }
            handler.handle(req, res, step);
            return;
          }
          if (err) {
            if (handler.length === 4) (handler as ErrorHandler)(err, req, res, step);
            else step(err);
            return;
          }
          if (handler.length === 4) { step(); return; }
          const result = (handler as Handler)(req, res, step);
          if (result && typeof (result as Promise<unknown>).catch === 'function') {
            (result as Promise<unknown>).catch(step);
          }
        } catch (caught) {
          step(caught);
        }
      };
      step(incomingErr);
    };

    next();
  }
}

/** Como express.Router(): se llama sin `new`. */
export function Router(): DemoRouter {
  return new DemoRouter();
}

export function createRequest(init: {
  method: string;
  pathWithQuery: string;
  headers: Record<string, string>;
  rawBody: Uint8Array | null;
}): DemoRequest {
  const url = new URL(init.pathWithQuery, 'http://demo.local');
  const query: Record<string, string | string[]> = {};
  url.searchParams.forEach((value, key) => {
    const existing = query[key];
    if (existing === undefined) query[key] = value;
    else query[key] = Array.isArray(existing) ? [...existing, value] : [existing, value];
  });
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(init.headers)) headers[key.toLowerCase()] = value;
  const req: DemoRequest = {
    method: init.method.toUpperCase(),
    url: init.pathWithQuery,
    originalUrl: init.pathWithQuery,
    path: decodeURIComponent(url.pathname),
    baseUrl: '',
    params: {},
    query,
    headers,
    body: {},
    rawBody: init.rawBody,
    ip: '127.0.0.1',
    header(name: string) { return headers[name.toLowerCase()]; },
    get(name: string) { return headers[name.toLowerCase()]; },
  };
  return req;
}

/** express.json(): interpreta el cuerpo JSON (límite 1 MB como en index.ts). */
function json(options: { limit?: string } = {}): Handler {
  void options;
  return (req, res, next) => {
    const type = req.header('content-type') ?? '';
    if (!req.rawBody || !type.includes('application/json')) { next(); return; }
    if (req.rawBody.length > 1024 * 1024) {
      res.status(413).json({ error: { message: 'La solicitud es demasiado grande.' } });
      return;
    }
    const text = new TextDecoder().decode(req.rawBody);
    if (!text.trim()) { next(); return; }
    try {
      req.body = JSON.parse(text);
      next();
    } catch {
      res.status(400).json({ error: { message: 'JSON inválido.' } });
    }
  };
}

/** express.raw(): entrega el cuerpo binario como Buffer si el tipo coincide. */
function raw(options: { type?: string | string[]; limit?: number } = {}): Handler {
  const types = options.type == null ? null : Array.isArray(options.type) ? options.type : [options.type];
  return (req, res, next) => {
    const type = (req.header('content-type') ?? '').split(';')[0].trim();
    if (types && !types.includes(type)) { next(); return; }
    const body = req.rawBody ?? new Uint8Array();
    if (options.limit && body.length > options.limit) {
      res.status(413).json({ error: { message: 'El archivo es demasiado grande.' } });
      return;
    }
    req.body = Buffer.from(body);
    next();
  };
}

function express(): never {
  throw new Error('El demo no crea aplicaciones Express completas; usa Router.');
}

express.Router = Router;
express.json = json;
express.raw = raw;

export { json, raw };
export type Request = DemoRequest;
export type Response = DemoResponse;
export type RequestHandler = Handler;
export default express;
