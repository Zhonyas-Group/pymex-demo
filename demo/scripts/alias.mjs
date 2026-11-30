// Redirecciones de módulos de Node → sustitutos del demo (compartidas por Vite y esbuild).
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SHIMS = resolve(ROOT, 'demo/runtime/shims');
const SERVER = resolve(ROOT, 'server/src');

export const ALIAS_PAQUETES = {
  express: resolve(SHIMS, 'express.ts'),
  pg: resolve(SHIMS, 'pg.ts'),
  jsonwebtoken: resolve(SHIMS, 'jsonwebtoken.ts'),
  'express-rate-limit': resolve(SHIMS, 'small.ts'),
  'node:async_hooks': resolve(SHIMS, 'small.ts'),
  'node:crypto': resolve(SHIMS, 'crypto.ts'),
};

/** Solo para el navegador: en Node se usa el Buffer nativo. */
export const BUFFER_CON_BASE64URL = resolve(SHIMS, 'buffer.ts');

/** Módulos propios del backend que en el demo se reemplazan por completo. */
export function reemplazoInterno(source, importer) {
  if (!importer || !resolve(importer).startsWith(SERVER)) return null;
  if (/(^|\/)storage\.js$/.test(source)) return resolve(SHIMS, 'storage.ts');
  if (/(^|\/)request-context\.js$/.test(source)) return resolve(SHIMS, 'request-context.ts');
  return null;
}

export { ROOT };
