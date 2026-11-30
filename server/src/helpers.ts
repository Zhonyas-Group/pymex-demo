import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type pg from 'pg';

export class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

/** Envuelve un handler async: cualquier throw cae en el error handler central de index.ts. */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

const TABLAS_PERMITIDAS = new Set([
  'cierres_caja', 'citas', 'clientes', 'cotizacion_detalles', 'cotizaciones',
  'empresa_miembros', 'empresas', 'entradas', 'factura_detalles', 'factura_pagos',
  'facturas', 'gastos', 'inventario_sucursal', 'movimientos_caja', 'productos',
  'proveedores', 'roles_plantilla', 'salidas', 'solicitud_transferencia_detalles',
  'solicitudes_transferencia', 'sucursales', 'super_administradores',
]);

const FUNCIONES_PERMITIDAS = new Set([
  'agregar_o_restaurar_servicio_general',
  'anular_factura', 'anular_anticipo', 'aplicar_anticipo_factura', 'aplicar_anticipos_cotizacion', 'aplicar_precios_documento_interno', 'buscar_usuario_por_email',
  'anular_pago_factura', 'actualizar_condiciones_documento', 'actualizar_itbis_documento',
  'cambiar_estado_cotizacion', 'crear_cotizacion_admin', 'crear_cotizacion_publica',
  'crear_factura_desde_cotizacion', 'crear_factura_pos', 'editar_cotizacion',
  'precio_sugerido_cotizacion', 'registrar_auditoria', 'reabrir_cotizacion',
  'archivar_factura', 'eliminar_cotizacion_controlada',
  'registrar_anticipo', 'registrar_pago_factura', 'saldo_pagos_por_factura', 'sincronizar_factura_desde_cotizacion', 'stock_disponible_por_producto',
  'stock_disponible_por_producto_publico', 'usar_cliente_existente_cotizacion',
  'usar_cliente_existente_factura', 'guardar_cifrado_cliente_documento',
]);

function assertTabla(table: string): void {
  if (!TABLAS_PERMITIDAS.has(table)) throw new HttpError(500, `Tabla no permitida: ${table}`);
}

function assertFuncion(fn: string): void {
  if (!FUNCIONES_PERMITIDAS.has(fn)) throw new HttpError(500, `Función no permitida: ${fn}`);
}

/** SELECT * FROM <tabla> ORDER BY id — tabla siempre un literal fijo en el route handler, nunca del cliente. */
export async function listAll(client: pg.PoolClient, table: string): Promise<any[]> {
  assertTabla(table);
  const { rows } = await client.query(`select * from ${table} order by id`);
  return rows;
}

/** INSERT parametrizado con columnas explícitas — misma forma que los .insert() de supabase-js que reemplaza. */
export async function insertRow(client: pg.PoolClient, table: string, data: Record<string, unknown>): Promise<any> {
  assertTabla(table);
  const cols = Object.keys(data);
  const values = Object.values(data);
  const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ');
  const { rows } = await client.query(
    `insert into ${table} (${cols.join(', ')}) values (${placeholders}) returning *`,
    values
  );
  return rows[0];
}

/** UPDATE ... WHERE id = $n parametrizado. */
export async function updateRow(client: pg.PoolClient, table: string, id: number, data: Record<string, unknown>): Promise<any> {
  assertTabla(table);
  const cols = Object.keys(data);
  const values = Object.values(data);
  const assignments = cols.map((c, i) => `${c} = $${i + 1}`).join(', ');
  const { rows } = await client.query(
    `update ${table} set ${assignments} where id = $${cols.length + 1} returning *`,
    [...values, id]
  );
  if (!rows[0]) throw new HttpError(404, 'El registro no existe o no está disponible.');
  return rows[0];
}

export async function deleteRow(client: pg.PoolClient, table: string, id: number): Promise<void> {
  assertTabla(table);
  const result = await client.query(`delete from ${table} where id = $1`, [id]);
  if (result.rowCount === 0) throw new HttpError(404, 'El registro no existe o no está disponible.');
}

/** Equivalente a contarPor() en src/data.ts: COUNT(*) WHERE columna = valor. */
export async function countWhere(client: pg.PoolClient, table: string, column: string, value: number): Promise<number> {
  assertTabla(table);
  const { rows } = await client.query(`select count(*)::int as n from ${table} where ${column} = $1`, [value]);
  return rows[0].n;
}

/**
 * SELECT * FROM public.<fn>(p_x => $1, ...) — llama a las mismas funciones
 * SECURITY DEFINER de supabase/*.sql que antes se invocaban vía supabase.rpc().
 * `fn` siempre es un literal fijo pasado por el route handler (nunca deriva
 * del body del request), así que no hay riesgo de inyección al interpolarlo.
 */
export async function callRpc(client: pg.PoolClient, fn: string, params: Record<string, unknown>): Promise<any[]> {
  assertFuncion(fn);
  const names = Object.keys(params);
  const values = Object.values(params);
  const args = names.map((n, i) => `${n} => $${i + 1}`).join(', ');
  const { rows } = await client.query(`select * from public.${fn}(${args})`, values);
  return rows;
}

export async function registrarAuditoria(
  client: pg.PoolClient,
  accion: string,
  objetivoTipo: string,
  objetivoId: string | number | null,
  detalles: Record<string, unknown> = {}
): Promise<void> {
  await callRpc(client, 'registrar_auditoria', {
    p_accion: accion,
    p_objetivo_tipo: objetivoTipo,
    p_objetivo_id: objetivoId == null ? null : String(objetivoId),
    p_detalles: JSON.stringify(detalles),
  });
}
