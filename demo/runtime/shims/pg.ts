// Sustituto de `pg` (node-postgres) para el demo: el backend real de Pymex
// ejecuta sus consultas contra PGlite (PostgreSQL compilado a WebAssembly).
// Reproduce el contrato que usa server/src: Pool.connect(), client.query(),
// client.release(), result.rows/rowCount y la serialización de parámetros de
// node-postgres (todo viaja como texto, arreglos como literal PostgreSQL).
import type { PGlite, Results } from '@electric-sql/pglite';

let database: PGlite | null = null;

export function setDemoDatabase(db: PGlite): void {
  database = db;
}

function requireDb(): PGlite {
  if (!database) throw new Error('La base de datos del demo todavía no está lista.');
  return database;
}

// Lista PostgreSQL en texto → arreglo de strings (como hace node-postgres con int8[]/date[]).
function parseTextArray(value: string): (string | null)[] {
  const inner = value.slice(1, -1);
  if (!inner) return [];
  const out: (string | null)[] = [];
  let current = '';
  let quoted = false;
  let wasQuoted = false;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (quoted) {
      if (ch === '\\') { current += inner[++i]; continue; }
      if (ch === '"') { quoted = false; continue; }
      current += ch;
      continue;
    }
    if (ch === '"') { quoted = true; wasQuoted = true; continue; }
    if (ch === ',') {
      out.push(!wasQuoted && current === 'NULL' ? null : current);
      current = '';
      wasQuoted = false;
      continue;
    }
    current += ch;
  }
  out.push(!wasQuoted && current === 'NULL' ? null : current);
  return out;
}

// node-postgres: int8 → string; date → string (server/src/db.ts lo fuerza).
const PARSERS: Record<number, (value: string) => unknown> = {
  20: (v) => v,
  1082: (v) => v,
  1016: parseTextArray,
  1182: parseTextArray,
};

function escapeArrayElement(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function arrayString(values: unknown[]): string {
  const parts = values.map((value) => {
    if (value == null) return 'NULL';
    if (Array.isArray(value)) return arrayString(value);
    if (value instanceof Uint8Array) {
      return `\\\\x${Array.from(value).map((b) => b.toString(16).padStart(2, '0')).join('')}`;
    }
    return `"${escapeArrayElement(String(prepareValue(value)))}"`;
  });
  return `{${parts.join(',')}}`;
}

function prepareValue(value: unknown): unknown {
  if (value == null) return null;
  if (value instanceof Uint8Array) return value;
  if (typeof value === 'object') {
    if (value instanceof Date) return value.toISOString();
    if (Array.isArray(value)) return arrayString(value);
    return JSON.stringify(value);
  }
  return String(value);
}

export interface QueryResult<R = any> {
  rows: R[];
  rowCount: number;
  fields: { name: string; dataTypeID: number }[];
}

function toResult(result: Results<any> | undefined): QueryResult {
  if (!result) return { rows: [], rowCount: 0, fields: [] };
  const rows = result.rows ?? [];
  // node-postgres: en consultas que devuelven columnas (SELECT o ... RETURNING)
  // rowCount es el número de filas; en el resto, las filas afectadas.
  const devuelveFilas = (result.fields ?? []).length > 0;
  return {
    rows,
    rowCount: devuelveFilas ? Math.max(rows.length, result.affectedRows ?? 0) : result.affectedRows ?? 0,
    fields: (result.fields ?? []).map((f) => ({ name: f.name, dataTypeID: f.dataTypeID })),
  };
}

export async function demoQuery(text: string | { text: string; values?: unknown[] }, values?: unknown[]): Promise<QueryResult> {
  let sql = text as string;
  let params = values;
  if (typeof text === 'object' && text) {
    sql = text.text;
    params = text.values ?? values;
  }
  const db = requireDb();
  if (!params || params.length === 0) {
    // Igual que node-postgres sin parámetros: protocolo simple (admite varias sentencias).
    const results = await db.exec(sql, { parsers: PARSERS });
    return toResult(results[results.length - 1]);
  }
  return toResult(await db.query(sql, params.map(prepareValue), { parsers: PARSERS }));
}

// Rol con el que "conecta" cada pool del backend real.
const ROLES_PERMITIDOS = new Set(['authenticator', 'app_auth_admin']);

export class PoolClient {
  constructor(private readonly user: string | null) {}

  async connectRole(): Promise<void> {
    if (this.user && ROLES_PERMITIDOS.has(this.user)) await demoQuery(`SET ROLE ${this.user}`);
  }

  query(text: any, values?: unknown[]): Promise<QueryResult> {
    return demoQuery(text, values);
  }

  release(): void {
    // El rol de sesión vuelve al dueño de la base; un error aquí no debe romper la petición.
    void demoQuery('RESET ROLE').catch(() => undefined);
  }
}

export class Pool {
  private readonly user: string | null;

  constructor(config: { user?: string } = {}) {
    this.user = config.user ?? null;
  }

  async connect(): Promise<PoolClient> {
    const client = new PoolClient(this.user);
    await client.connectRole();
    return client;
  }

  async query(text: any, values?: unknown[]): Promise<QueryResult> {
    const client = await this.connect();
    try {
      return await client.query(text, values);
    } finally {
      client.release();
    }
  }

  on(): this {
    return this;
  }

  async end(): Promise<void> {}
}

export const types = {
  setTypeParser(): void {
    // Los parsers equivalentes ya están fijados en PARSERS.
  },
};

export default { Pool, types };
