// Ejecuta el backend del demo en Node (misma pila que en el navegador, PGlite en
// memoria), siembra los datos y recorre los flujos principales de cada cuenta.
import { build } from 'esbuild';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ALIAS_PAQUETES, reemplazoInterno, ROOT } from './alias.mjs';

const salida = resolve(ROOT, 'demo/.cache/prueba-backend.mjs');
await build({
  entryPoints: [resolve(ROOT, 'demo/scripts/prueba-backend.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  outfile: salida,
  external: ['@electric-sql/pglite', 'bcryptjs', 'fflate', 'buffer'],
  alias: ALIAS_PAQUETES,
  logLevel: 'warning',
  plugins: [{
    name: 'reemplazos-demo',
    setup(b) {
      b.onResolve({ filter: /(storage|request-context)\.js$/ }, (args) => {
        const destino = reemplazoInterno(args.path, args.importer);
        return destino ? { path: destino } : undefined;
      });
    },
  }],
});
await import(pathToFileURL(salida).href);
