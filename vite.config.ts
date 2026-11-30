import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';
import {ALIAS_PAQUETES, BUFFER_CON_BASE64URL, reemplazoInterno} from './demo/scripts/alias.mjs';

// Demo de Pymex: el backend real (server/src) se empaqueta para el navegador.
// DEMO_BASE es la subruta de GitHub Pages ("/pymex-demo/"); en local es "/".
const base = process.env.DEMO_BASE ?? '/';

function reemplazosDemo(): Plugin {
  return {
    name: 'pymex-demo-reemplazos',
    enforce: 'pre',
    resolveId(source, importer) {
      return reemplazoInterno(source, importer);
    },
  };
}

export default defineConfig(() => {
  return {
    base,
    plugins: [reemplazosDemo(), react(), tailwindcss()],
    resolve: {
      alias: [
        {find: /^buffer$/, replacement: BUFFER_CON_BASE64URL},
        ...Object.entries(ALIAS_PAQUETES).map(([find, replacement]) => ({
          find: new RegExp(`^${find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`),
          replacement: replacement as string,
        })),
      ],
    },
    define: {
      // El backend lee process.env en tiempo de ejecución; demo/navegador/arranque.ts lo crea.
      'process.env': 'globalThis.process.env',
      'import.meta.env.VITE_API_URL': JSON.stringify(`${base}backend`),
      'import.meta.env.VITE_SHOW_TEST_ACCOUNTS': JSON.stringify('true'),
    },
    optimizeDeps: {
      exclude: ['@electric-sql/pglite'],
      esbuildOptions: {target: 'es2022'},
    },
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 2500,
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
