import pg from 'pg';
import { requestedSucursalId } from './request-context.js';

const { Pool, types } = pg;

// node-postgres parses `date` columns (OID 1082) into JS Date objects by
// default, which res.json() then serializes as a full ISO timestamp
// ("2026-08-04T00:00:00.000Z") — the old PostgREST-backed client returned
// plain "YYYY-MM-DD" strings for `date` columns, which is what every
// fecha-rendering view in src/ was written to expect. Keep it as the raw
// string instead of parsing it, to match that contract (and avoid UTC
// midnight timezone-shift bugs on top).
types.setTypeParser(1082, (val) => val);

/**
 * Pool "de datos": conecta como `authenticator`, el mismo rol que usaría
 * PostgREST — solo tiene permiso para SET ROLE a anon/authenticated, nunca
 * lee/escribe tablas directamente con sus propios privilegios.
 */
const pool = new Pool({
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT ?? 5432),
  database: process.env.DATABASE_NAME,
  user: 'authenticator',
  password: process.env.AUTHENTICATOR_PASSWORD,
});

/**
 * Pool "de auth": conecta como `app_auth_admin`, rol propio y único que puede
 * leer/escribir `auth.users`. Nunca se usa para tablas de negocio.
 */
const authAdminPool = new Pool({
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT ?? 5432),
  database: process.env.DATABASE_NAME,
  user: 'app_auth_admin',
  password: process.env.AUTH_ADMIN_PASSWORD,
});

/** Conexión del backend sin SET ROLE, limitada a funciones de mantenimiento explícitas. */
const maintenancePool = new Pool({
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT ?? 5432),
  database: process.env.DATABASE_NAME,
  user: 'authenticator',
  password: process.env.AUTHENTICATOR_PASSWORD,
});

/** Readiness: comprueba tanto el acceso operativo/RLS como el de autenticación. */
export async function checkDatabaseHealth(): Promise<void> {
  await Promise.all([
    pool.query('select 1'),
    authAdminPool.query('select 1'),
  ]);
}

export type Role = 'anon' | 'authenticated';

/**
 * Por cada request abre una
 * transacción, fija el rol de Postgres y el claim `sub` del JWT vía
 * SET LOCAL — dentro de esa transacción, auth.uid()/tiene_permiso()/RLS de
 * las políticas RLS y helpers históricos funcionan sin cambios.
 *
 * `auth.uid()`/`auth.role()` son funciones propias definidas en
 * docker/postgres/bootstrap.sql y leen estos GUCs por petición.
 */
export async function withTx<T>(
  role: Role,
  userId: string | null,
  fn: (client: pg.PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL ROLE ${role}`);
    await client.query("SELECT set_config('request.jwt.claim.role', $1, true)", [role]);
    if (userId) {
      await client.query("SELECT set_config('request.jwt.claim.sub', $1, true)", [userId]);
      // La cabecera solo expresa una preferencia. PostgreSQL comprueba que el
      // usuario esté asignado a esa sucursal; sin cabecera usa la predeterminada.
      try {
        const { rows } = await client.query('select public.resolver_sucursal_activa($1) as id', [requestedSucursalId()]);
        if (rows[0]?.id) {
          await client.query("SELECT set_config('app.sucursal_id', $1, true)", [String(rows[0].id)]);
        }
      } catch (err: any) {
        // Compatibilidad durante el primer arranque, antes de aplicar 006.
        if (err?.code !== '42883') throw err;
      }
    }
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/** Para login/alta de usuarios — bypassa RLS de negocio, solo toca auth.users. */
export async function withAuthAdmin<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await authAdminPool.connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}

export async function withMaintenance<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await maintenancePool.connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}
