// Base de datos del demo: PostgreSQL real (PGlite) con el esquema completo de Pymex.
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { PASOS_ESQUEMA, VERSION_ESQUEMA } from './generated/esquema';
import { setDemoDatabase } from './shims/pg';

/** Cambia este número para obligar a todos los navegadores a regenerar sus datos. */
export const VERSION_DATOS_DEMO = 2;
export const VERSION_COMPLETA = `${VERSION_ESQUEMA}-${VERSION_DATOS_DEMO}`;

export interface BaseDemo {
  db: PGlite;
  /**
   * lista: base existente y completa · nueva: recién creada, falta sembrar ·
   * reiniciar: base de otra versión o con un sembrado interrumpido (hay que borrarla).
   */
  estado: 'lista' | 'nueva' | 'reiniciar';
}

export async function abrirBaseDemo(dataDir?: string): Promise<BaseDemo> {
  // relaxedDurability: cada consulta responde sin esperar a IndexedDB; PGlite
  // agrupa y guarda los cambios en segundo plano (≈10× más rápido en el navegador).
  const db = await PGlite.create({ dataDir, relaxedDurability: true, extensions: { pgcrypto } });
  const meta = await db.query<{ existe: boolean }>(
    "select to_regclass('public.pymex_demo_meta') is not null as existe"
  );
  if (meta.rows[0]?.existe) {
    const version = await db.query<{ valor: string }>("select valor from public.pymex_demo_meta where clave = 'version'");
    const sembrado = await db.query<{ valor: string }>("select valor from public.pymex_demo_meta where clave = 'sembrado'");
    if (version.rows[0]?.valor !== VERSION_COMPLETA || sembrado.rows[0]?.valor !== 'si') return { db, estado: 'reiniciar' };
    await prepararSesion(db);
    setDemoDatabase(db);
    return { db, estado: 'lista' };
  }

  for (const paso of PASOS_ESQUEMA) {
    try {
      await db.exec(paso.sql);
    } catch (error) {
      throw new Error(`No se pudo aplicar ${paso.nombre}: ${(error as Error).message}`);
    }
  }
  await db.exec(`
    create table public.pymex_demo_meta (clave text primary key, valor text not null);
    revoke all on public.pymex_demo_meta from public, anon, authenticated;
    insert into public.pymex_demo_meta values ('version', '${VERSION_COMPLETA}'), ('sembrado', 'no');
  `);
  await prepararSesion(db);
  setDemoDatabase(db);
  return { db, estado: 'nueva' };
}

async function prepararSesion(db: PGlite): Promise<void> {
  // Igual que producción (migración 017): la fecha operativa es la de Santo Domingo.
  await db.exec("set time zone 'America/Santo_Domingo'");
}

export async function marcarSembrado(db: PGlite): Promise<void> {
  await db.exec("update public.pymex_demo_meta set valor = 'si' where clave = 'sembrado'");
}
