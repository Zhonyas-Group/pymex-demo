// Empaqueta el esquema SQL real de Pymex (el mismo orden que
// docker/supabase/volumes/db/init-business-schema.sh) en un módulo que el
// demo ejecuta dentro de PGlite. Se regenera antes de cada build.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const leer = (ruta) => readFileSync(resolve(ROOT, ruta), 'utf8');
const sha256 = (texto) => createHash('sha256').update(texto).digest('hex');

const SCRIPTS_NEGOCIO = [
  'schema.sql', 'rls_policies.sql', 'codigos_automaticos.sql', 'entradas_sin_proveedor.sql',
  'multiempresa_schema.sql', 'multiempresa_triggers.sql', 'multiempresa_rls.sql', 'reservas.sql',
  'marca_empresa.sql', 'tema_empresa.sql', 'facturacion.sql', 'vitrina_publica.sql',
  'tipos_producto.sql', 'pagos_factura.sql', 'citas.sql', 'integridad_operativa.sql',
];

const pasos = [];
pasos.push({
  nombre: 'bootstrap.sql',
  sql: leer('docker/postgres/bootstrap.sql').replaceAll(":'app_password'", "'pymex-demo-local'"),
});
pasos.push({
  nombre: 'pymex_schema_migrations',
  sql: `create table if not exists public.pymex_schema_migrations (
  version text primary key,
  checksum text not null,
  aplicado_en timestamptz not null default now()
);`,
});
for (const archivo of SCRIPTS_NEGOCIO) pasos.push({ nombre: archivo, sql: leer(`supabase/${archivo}`) });

const migraciones = readdirSync(resolve(ROOT, 'docker/postgres/migrations'))
  .filter((f) => /^[0-9]{3}_[a-z0-9_]+\.sql$/.test(f))
  .sort();
for (const archivo of migraciones) {
  const sql = leer(`docker/postgres/migrations/${archivo}`);
  pasos.push({
    nombre: archivo,
    sql: `begin;\n${sql}\n;\ninsert into public.pymex_schema_migrations(version, checksum) values ('${archivo}', '${sha256(sql)}');\ncommit;`,
  });
}
pasos.push({ nombre: 'finalize-permissions.sql', sql: leer('docker/postgres/finalize-permissions.sql') });

const version = sha256(pasos.map((p) => p.sql).join('\n--\n')).slice(0, 16);
const salida = resolve(ROOT, 'demo/runtime/generated/esquema.ts');
mkdirSync(dirname(salida), { recursive: true });
writeFileSync(
  salida,
  `// Generado por demo/scripts/generar-esquema.mjs — no editar a mano.\n` +
  `export const VERSION_ESQUEMA = ${JSON.stringify(version)};\n` +
  `export const PASOS_ESQUEMA: { nombre: string; sql: string }[] = ${JSON.stringify(pasos)};\n`
);
console.log(`Esquema del demo: ${pasos.length} pasos, versión ${version}`);
