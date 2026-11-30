import assert from 'node:assert/strict';
import { before, describe, test } from 'node:test';
import bcrypt from 'bcryptjs';
import { strFromU8, unzipSync } from 'fflate';
import pg from 'pg';

const API_URL = process.env.TEST_API_URL ?? 'http://127.0.0.1:18787';
const DB_HOST = process.env.TEST_DATABASE_HOST ?? '127.0.0.1';
const DB_PORT = Number(process.env.TEST_DATABASE_PORT ?? 15432);
const DB_PASSWORD = process.env.TEST_DATABASE_PASSWORD ?? 'test-only-postgres-password';
const PASSWORD = 'TestPassword123!';

type JsonObject = Record<string, any>;

let ownerAToken = '';
let ownerBToken = '';
let employeeAToken = '';
let employeeBToken = '';
let superAdminToken = '';
let ownerAId = '';
let employeeAId = '';
let empresaAId = 0;
let ownerAMembershipId = 0;
let employeeAMembershipId = 0;
let employeeBMembershipId = 0;

async function api(path: string, options: RequestInit = {}, token?: string) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const body: JsonObject = response.status === 204
    ? {}
    : await response.json().catch(() => ({})) as JsonObject;
  return { response, body };
}

async function descargarExcel(path: string, token: string) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const archivos = response.ok ? unzipSync(new Uint8Array(await response.arrayBuffer())) : {};
  const libro = archivos['xl/workbook.xml'] ? strFromU8(archivos['xl/workbook.xml']) : '';
  return { response, libro, archivos };
}

async function waitForApi(): Promise<void> {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(`${API_URL}/health`);
      if (response.ok) return;
    } catch {
      // El stack aislado todavía está inicializando PostgreSQL/API.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`La API de pruebas no respondió en ${API_URL}.`);
}

async function createAuthUser(client: pg.Client, email: string): Promise<string> {
  const encrypted = await bcrypt.hash(PASSWORD, 4);
  const { rows } = await client.query(
    `insert into auth.users (
       instance_id, id, aud, role, email, encrypted_password,
       confirmed_at, raw_app_meta_data, raw_user_meta_data,
       created_at, updated_at, confirmation_token, recovery_token,
       email_change_token, email_change
     ) values (
       '00000000-0000-0000-0000-000000000000', gen_random_uuid(),
       'authenticated', 'authenticated', $1, $2, now(),
       '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
       now(), now(), '', '', '', ''
     ) returning id`,
    [email, encrypted]
  );
  return rows[0].id;
}

async function withSchemaClient<T>(fn: (client: pg.Client) => Promise<T>): Promise<T> {
  const client = new pg.Client({
    host: DB_HOST,
    port: DB_PORT,
    database: 'postgres',
    user: 'postgres',
    password: DB_PASSWORD,
  });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end();
  }
}

async function login(email: string, password = PASSWORD): Promise<string> {
  const { response, body } = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  assert.equal(response.status, 200, JSON.stringify(body));
  return body.session.access_token;
}

before(async () => {
  await waitForApi();

  const authClient = new pg.Client({
    host: DB_HOST,
    port: DB_PORT,
    database: 'postgres',
    user: 'app_auth_admin',
    password: DB_PASSWORD,
  });
  const schemaClient = new pg.Client({
    host: DB_HOST,
    port: DB_PORT,
    database: 'postgres',
    user: 'postgres',
    password: DB_PASSWORD,
  });
  await authClient.connect();
  await schemaClient.connect();
  try {
    ownerAId = await createAuthUser(authClient, 'owner-a@test.invalid');
    const ownerBId = await createAuthUser(authClient, 'owner-b@test.invalid');
    employeeAId = await createAuthUser(authClient, 'employee-a@test.invalid');
    const employeeBId = await createAuthUser(authClient, 'employee-b@test.invalid');
    const superAdminId = await createAuthUser(authClient, 'super@test.invalid');

    const empresaA = await schemaClient.query(
      `insert into empresas (nombre, slug) values ('Empresa A', 'empresa-a') returning id`
    );
    const empresaB = await schemaClient.query(
      `insert into empresas (nombre, slug) values ('Empresa B', 'empresa-b') returning id`
    );
    empresaAId = Number(empresaA.rows[0].id);

    const ownerMembership = await schemaClient.query(
      `insert into empresa_miembros (empresa_id, usuario_id, email, rol, permisos)
       values ($1, $2, 'owner-a@test.invalid', 'dueño', '{}') returning id`,
      [empresaAId, ownerAId]
    );
    ownerAMembershipId = Number(ownerMembership.rows[0].id);
    const employeeMembership = await schemaClient.query(
      `insert into empresa_miembros (empresa_id, usuario_id, email, rol, permisos)
       values ($1, $2, 'employee-a@test.invalid', 'empleado', $3) returning id`,
      [empresaAId, employeeAId, ['miembros.ver', 'miembros.gestionar']]
    );
    employeeAMembershipId = Number(employeeMembership.rows[0].id);
    const employeeBMembership = await schemaClient.query(
      `insert into empresa_miembros (empresa_id, usuario_id, email, rol, permisos)
       values ($1, $2, 'employee-b@test.invalid', 'empleado', '{}') returning id`,
      [empresaAId, employeeBId]
    );
    employeeBMembershipId = Number(employeeBMembership.rows[0].id);
    await schemaClient.query(
      `insert into empresa_miembros (empresa_id, usuario_id, email, rol, permisos)
       values ($1, $2, 'owner-b@test.invalid', 'dueño', '{}')`,
      [Number(empresaB.rows[0].id), ownerBId]
    );
    await schemaClient.query('insert into super_administradores (usuario_id) values ($1)', [superAdminId]);
  } finally {
    await authClient.end();
    await schemaClient.end();
  }

  ownerAToken = await login('owner-a@test.invalid');
  ownerBToken = await login('owner-b@test.invalid');
  employeeAToken = await login('employee-a@test.invalid');
  employeeBToken = await login('employee-b@test.invalid');
  superAdminToken = await login('super@test.invalid');
});

describe('almacenamiento persistente de imágenes', () => {
  const publicPath = new URL(API_URL).pathname.replace(/\/$/, '') + '/api/storage/local/';
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=', 'base64');
  const authorize = (bucket: string, path: string, token?: string, extra = {}) => api('/api/storage/presign', {
    method: 'POST',
    body: JSON.stringify({ bucket, path, contentType: 'image/png', size: png.length, ...extra }),
  }, token);

  test('guarda y sirve fotos y logos, con URL de carga de un solo uso', async () => {
    for (const bucket of ['productos', 'logos']) {
      const signed = await authorize(bucket, empresaAId + '/../../otra.png', ownerAToken);
      assert.equal(signed.response.status, 200, JSON.stringify(signed.body));
      const publicUrl = new URL(signed.body.publicUrl);
      assert.equal(publicUrl.origin, new URL(API_URL).origin);
      assert.ok(publicUrl.pathname.startsWith(publicPath + bucket + '/' + empresaAId + '/'));
      const options = { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: png };
      assert.equal((await fetch(signed.body.uploadUrl, options)).status, 200);
      const image = await fetch(signed.body.publicUrl);
      assert.equal(image.status, 200);
      assert.equal(image.headers.get('content-type'), 'image/png');
      assert.equal(image.headers.get('x-content-type-options'), 'nosniff');
      assert.deepEqual(Buffer.from(await image.arrayBuffer()), png);
      assert.equal((await fetch(signed.body.uploadUrl, options)).status, 403);
    }
  });

  test('exige sesión y permisos; no autoriza logos de otra empresa', async () => {
    assert.equal((await authorize('productos', 'foto.png')).response.status, 401);
    for (const bucket of ['productos', 'logos']) {
      assert.equal((await authorize(bucket, empresaAId + '/foto.png', employeeAToken)).response.status, 403);
    }
    assert.equal((await authorize('logos', empresaAId + '/foto.png', ownerBToken)).response.status, 403);
    assert.equal((await authorize('logos', '../foto.png', ownerAToken)).response.status, 400);
    const foreign = await authorize('productos', empresaAId + '/foto.png', ownerBToken);
    assert.equal(foreign.response.status, 200);
    assert.ok(!new URL(foreign.body.publicUrl).pathname.startsWith(publicPath + 'productos/' + empresaAId + '/'));
  });

  test('rechaza formato, tamaño y contenido no autorizado sin publicar el archivo', async () => {
    for (const extra of [{ size: 0 }, { size: 5 * 1024 * 1024 + 1 }, { contentType: 'image/svg+xml' }]) {
      assert.equal((await authorize('productos', 'foto.png', ownerAToken, extra)).response.status, 400);
    }
    for (const body of [png.subarray(0, 10), Buffer.alloc(png.length, 65)]) {
      const signed = await authorize('productos', 'foto.png', ownerAToken);
      assert.equal(signed.response.status, 200);
      const rejected = await fetch(signed.body.uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body });
      assert.equal(rejected.status, 400);
      assert.equal((await fetch(signed.body.publicUrl)).status, 404);
    }
    assert.equal((await fetch(API_URL + '/api/storage/local/productos/1/.hidden')).status, 404);
  });
});

describe('aislamiento multiempresa', () => {
  test('una empresa no puede leer productos de otra', async () => {
    const create = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Producto privado A', categoria: null,
        precio_venta: 100, stock_minimo: 1, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(create.response.status, 201, JSON.stringify(create.body));

    const own = await api('/api/productos', {}, ownerAToken);
    const foreign = await api('/api/productos', {}, ownerBToken);
    assert.equal(own.response.status, 200);
    assert.equal(foreign.response.status, 200);
    assert.ok(own.body.some((row: JsonObject) => row.nombre === 'Producto privado A'));
    assert.ok(!foreign.body.some((row: JsonObject) => row.nombre === 'Producto privado A'));
    assert.equal(own.body.filter((row: JsonObject) => row.es_servicio_general).length, 1);
    assert.equal(foreign.body.filter((row: JsonObject) => row.es_servicio_general).length, 1);
  });
});

describe('configuración visual por empresa', () => {
  test('el dueño guarda una paleta y el perfil la devuelve', async () => {
    const tema = { primary: '#0F766E', secondary: '#99F6E4', background: '#F0FDFA' };
    const update = await api(`/api/empresas/${empresaAId}/tema`, {
      method: 'PUT',
      body: JSON.stringify({ tema }),
    }, ownerAToken);
    assert.equal(update.response.status, 204, JSON.stringify(update.body));

    const perfil = await api('/api/perfil', {}, ownerAToken);
    assert.equal(perfil.response.status, 200, JSON.stringify(perfil.body));
    assert.deepEqual(perfil.body.empresaTema, tema);

    const publica = await api('/api/empresas/by-slug/empresa-a');
    assert.equal(publica.response.status, 200, JSON.stringify(publica.body));
    assert.deepEqual(publica.body.tema, tema);
  });

  test('rechaza colores inválidos y miembros sin permiso', async () => {
    const invalido = await api(`/api/empresas/${empresaAId}/tema`, {
      method: 'PUT',
      body: JSON.stringify({ tema: { primary: 'red', secondary: '#FFFFFF', background: '#FFFFFF' } }),
    }, ownerAToken);
    assert.equal(invalido.response.status, 400, JSON.stringify(invalido.body));

    const sinPermiso = await api(`/api/empresas/${empresaAId}/tema`, {
      method: 'PUT',
      body: JSON.stringify({ tema: { primary: '#1D4ED8', secondary: '#BFDBFE', background: '#EFF6FF' } }),
    }, employeeAToken);
    assert.equal(sinPermiso.response.status, 404, JSON.stringify(sinPermiso.body));
  });
});

describe('datos comerciales de la empresa', () => {
  const datos = {
    nombre: 'Empresa A Comercial', razon_social: 'Empresa A, SRL', rnc: '1-31-12345-6',
    direccion: 'Av. Principal 123, Santo Domingo', telefono: '(809) 555-0100',
    whatsapp: '+1 809 555 0101', correo: 'VENTAS@EMPRESA-A.TEST',
    sitio_web: 'https://empresa-a.test', instagram: '@empresa_a', facebook: 'Empresa A',
    mensaje_documentos: 'Gracias por confiar en nosotros.', mostrar_direccion_documentos: true,
  };

  test('el dueño guarda datos normalizados y se publican en su vitrina', async () => {
    const update = await api(`/api/empresas/${empresaAId}/datos`, {
      method: 'PUT', body: JSON.stringify(datos),
    }, ownerAToken);
    assert.equal(update.response.status, 204, JSON.stringify(update.body));

    const perfil = await api('/api/perfil', {}, ownerAToken);
    assert.equal(perfil.response.status, 200, JSON.stringify(perfil.body));
    assert.equal(perfil.body.empresaNombre, datos.nombre);
    assert.equal(perfil.body.empresaDatos.rnc, '131123456');
    assert.equal(perfil.body.empresaDatos.correo, 'ventas@empresa-a.test');
    assert.equal(perfil.body.empresaDatos.mostrar_direccion_documentos, true);

    const publica = await api('/api/empresas/by-slug/empresa-a');
    assert.equal(publica.response.status, 200, JSON.stringify(publica.body));
    assert.equal(publica.body.telefono, datos.telefono);
    assert.equal(publica.body.direccion, datos.direccion);
  });

  test('rechaza formatos inválidos y miembros sin permiso', async () => {
    for (const cambio of [
      { rnc: '123' }, { telefono: 'teléfono inválido' }, { sitio_web: 'empresa-a.test' },
    ]) {
      const invalido = await api(`/api/empresas/${empresaAId}/datos`, {
        method: 'PUT', body: JSON.stringify({ ...datos, ...cambio }),
      }, ownerAToken);
      assert.equal(invalido.response.status, 400, JSON.stringify(invalido.body));
    }
    const sinPermiso = await api(`/api/empresas/${empresaAId}/datos`, {
      method: 'PUT', body: JSON.stringify(datos),
    }, employeeAToken);
    assert.equal(sinPermiso.response.status, 404, JSON.stringify(sinPermiso.body));
  });
});

describe('integridad de membresías', () => {
  test('el dueño crea empleados con cuenta, permisos y alcance solo en su empresa', async () => {
    const payload = { email: ' NUEVO-EQUIPO@test.invalid ', password: PASSWORD, permisos: ['productos.ver'], rol: 'empleado', alcance_datos: 'propio' };
    for (const token of [ownerBToken, employeeAToken]) {
      const denied = await api(`/api/empresas/${empresaAId}/miembros/con-cuenta`, {
        method: 'POST', body: JSON.stringify(payload),
      }, token);
      assert.equal(denied.response.status, 403, JSON.stringify(denied.body));
    }
    const created = await api(`/api/empresas/${empresaAId}/miembros/con-cuenta`, {
      method: 'POST', body: JSON.stringify(payload),
    }, ownerAToken);
    assert.equal(created.response.status, 201, JSON.stringify(created.body));
    assert.equal(created.body.email, 'nuevo-equipo@test.invalid');
    const members = await api(`/api/empresas/${empresaAId}/miembros`, {}, ownerAToken);
    const member = members.body.find((row: JsonObject) => row.usuario_id === created.body.id);
    assert.equal(member.rol, 'empleado');
    assert.equal(member.alcance_datos, 'propio');
    assert.deepEqual(member.permisos, ['productos.ver']);
    const session = await api('/api/auth/login', {
      method: 'POST', body: JSON.stringify({ email: created.body.email, password: PASSWORD }),
    });
    assert.equal(session.response.status, 200, JSON.stringify(session.body));
    await withSchemaClient(async client => {
      const user = await client.query('select must_change_password from auth.users where id = $1', [created.body.id]);
      assert.equal(user.rows[0].must_change_password, true);
    });
    const foreign = await api(`/api/empresas/${empresaAId}/miembros`, {}, ownerBToken);
    assert.equal(foreign.response.status, 200);
    assert.equal(foreign.body.length, 0);
    const edit = await api(`/api/miembros/${member.id}`, {
      method: 'PUT', body: JSON.stringify({ rol: 'dueño', permisos: [], estado: 'Activo' }),
    }, ownerBToken);
    assert.equal(edit.response.status, 404, JSON.stringify(edit.body));
    const duplicate = await api(`/api/empresas/${empresaAId}/miembros/con-cuenta`, {
      method: 'POST', body: JSON.stringify(payload),
    }, ownerAToken);
    assert.equal(duplicate.response.status, 409, JSON.stringify(duplicate.body));
  });

  test('el dueño elige el rol al crear y se rechazan roles o alcances inválidos', async () => {
    const payload = { email: 'nuevo-dueno@test.invalid', password: PASSWORD, permisos: ['productos.ver'], rol: 'dueño', alcance_datos: 'propio' };
    for (const invalid of [{ rol: 'superadmin' }, { alcance_datos: 'todos' }]) {
      const result = await api(`/api/empresas/${empresaAId}/miembros/con-cuenta`, {
        method: 'POST', body: JSON.stringify({ ...payload, ...invalid }),
      }, ownerAToken);
      assert.equal(result.response.status, 400, JSON.stringify(result.body));
    }
    const result = await api(`/api/empresas/${empresaAId}/miembros/con-cuenta`, {
      method: 'POST', body: JSON.stringify(payload),
    }, ownerAToken);
    assert.equal(result.response.status, 201, JSON.stringify(result.body));
    const members = await api(`/api/empresas/${empresaAId}/miembros`, {}, ownerAToken);
    const member = members.body.find((row: JsonObject) => row.usuario_id === result.body.id);
    assert.equal(member.rol, 'dueño');
    assert.equal(member.alcance_datos, 'empresa');
    assert.deepEqual(member.permisos, []);
    const disable = await api(`/api/miembros/${member.id}/desactivar`, { method: 'PUT' }, ownerAToken);
    assert.equal(disable.response.status, 204, JSON.stringify(disable.body));
  });

  test('un empleado no puede editar su propia membresía', async () => {
    const result = await api(`/api/miembros/${employeeAMembershipId}/permisos`, {
      method: 'PUT',
      body: JSON.stringify({ permisos: ['productos.ver', 'productos.editar'] }),
    }, employeeAToken);
    assert.equal(result.response.status, 400, JSON.stringify(result.body));
    assert.match(result.body.error.message, /propia membresía/i);
  });

  test('un empleado no puede desactivar al dueño', async () => {
    const result = await api(`/api/miembros/${ownerAMembershipId}/desactivar`, {
      method: 'PUT',
    }, employeeAToken);
    assert.equal(result.response.status, 400, JSON.stringify(result.body));
    assert.match(result.body.error.message, /dueño/i);
  });

  test('la empresa no puede quedarse sin dueño activo', async () => {
    const result = await api(`/api/miembros/${ownerAMembershipId}/desactivar`, {
      method: 'PUT',
    }, ownerAToken);
    assert.equal(result.response.ok, false);
  });

  test('un empleado no puede cambiar el rol de otro empleado', async () => {
    const result = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ rol: 'dueño', permisos: [], estado: 'Activo' }),
    }, employeeAToken);
    assert.equal(result.response.status, 400, JSON.stringify(result.body));
    assert.match(result.body.error.message, /solo el dueño/i);
  });

  test('un dueño puede promover, degradar, desactivar y reactivar un miembro', async () => {
    const branch = await api('/api/sucursales', {
      method: 'POST',
      body: JSON.stringify({ nombre: 'Sucursal previa a promoción', codigo: 'PRE-PROMOCION' }),
    }, ownerAToken);
    assert.equal(branch.response.status, 201, JSON.stringify(branch.body));

    const promote = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ rol: 'dueño', permisos: [], estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(promote.response.status, 204, JSON.stringify(promote.body));

    const promotedProfile = await api('/api/perfil', {}, employeeBToken);
    assert.equal(promotedProfile.response.status, 200, JSON.stringify(promotedProfile.body));
    assert.ok(promotedProfile.body.sucursales.some((row: JsonObject) => Number(row.id) === Number(branch.body.id)));

    const demote = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ rol: 'empleado', permisos: ['productos.ver'], estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(demote.response.status, 204, JSON.stringify(demote.body));

    const disable = await api(`/api/miembros/${employeeBMembershipId}/desactivar`, {
      method: 'PUT',
    }, ownerAToken);
    assert.equal(disable.response.status, 204, JSON.stringify(disable.body));

    const reactivate = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ rol: 'empleado', permisos: ['productos.ver'], estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(reactivate.response.status, 204, JSON.stringify(reactivate.body));
  });
});

describe('integridad de inventario', () => {
  test('permite editar un artículo con existencias y agregar su imagen después', async () => {
    const create = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Artículo editable', precio_venta: 100,
        stock_minimo: 1, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(create.response.status, 201, JSON.stringify(create.body));

    const entry = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({
        fecha: '2026-08-10', producto_id: create.body.id,
        cantidad: 4, precio_compra_historico: 50,
      }),
    }, ownerAToken);
    assert.equal(entry.response.status, 201, JSON.stringify(entry.body));

    const update = await api(`/api/productos/${create.body.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nombre: 'Artículo editable actualizado', categoria: 'Pruebas',
        precio_venta: 125, stock_minimo: 2, estado: 'Activo',
        imagen_url: 'https://example.com/articulo-editado.jpg',
        descripcion: 'Imagen agregada después de registrar existencias.',
      }),
    }, ownerAToken);
    assert.equal(update.response.status, 204, JSON.stringify(update.body));

    const products = await api('/api/productos', {}, ownerAToken);
    const updated = products.body.find((row: JsonObject) => Number(row.id) === Number(create.body.id));
    assert.equal(updated?.nombre, 'Artículo editable actualizado');
    assert.equal(updated?.imagen_url, 'https://example.com/articulo-editado.jpg');
    assert.equal(Number(updated?.cantidad_disponible), 4);
  });

  test('los servicios rechazan movimientos físicos', async () => {
    const create = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Servicio', nombre: 'Consulta', precio_venta: 500,
        stock_minimo: 0, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(create.response.status, 201, JSON.stringify(create.body));

    const entry = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({
        fecha: '2026-08-10', producto_id: create.body.id,
        cantidad: 1, precio_compra_historico: 0,
      }),
    }, ownerAToken);
    assert.equal(entry.response.status, 400, JSON.stringify(entry.body));
    assert.match(entry.body.error.message, /servicios/i);
  });

  test('una cotización no reserva ni descuenta inventario', async () => {
    const product = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Producto reservado', precio_venta: 100,
        stock_minimo: 1, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(product.response.status, 201, JSON.stringify(product.body));

    const entry = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({
        fecha: '2026-08-10', producto_id: product.body.id,
        cantidad: 10, precio_compra_historico: 40,
      }),
    }, ownerAToken);
    assert.equal(entry.response.status, 201, JSON.stringify(entry.body));

    const quote = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente prueba', telefono: '8095550000', fecha: '2026-08-10',
        items: [{ producto_id: product.body.id, cantidad: 8, precio_unitario_historico: 100 }],
      }),
    }, ownerAToken);
    assert.equal(quote.response.status, 200, JSON.stringify(quote.body));

    const exit = await api('/api/salidas', {
      method: 'POST',
      body: JSON.stringify({
        fecha: '2026-08-10', producto_id: product.body.id,
        cantidad: 3, motivo: 'Uso interno',
      }),
    }, ownerAToken);
    assert.equal(exit.response.status, 201, JSON.stringify(exit.body));
    const products = await api('/api/productos', {}, ownerAToken);
    const updated = products.body.find((row: JsonObject) => Number(row.id) === Number(product.body.id));
    assert.equal(Number(updated.cantidad_disponible), 7);
    assert.equal(Number(updated.stock_reservado), 0);
  });
});

describe('sucursales y transferencias', () => {
  test('mantiene inventario independiente y completa una transferencia entre locales', async () => {
    const sucursalesIniciales = await api('/api/sucursales', {}, ownerAToken);
    assert.equal(sucursalesIniciales.response.status, 200, JSON.stringify(sucursalesIniciales.body));
    const principal = sucursalesIniciales.body.find((row: JsonObject) => row.es_principal);
    assert.ok(principal);

    const nombreVacio = await api(`/api/sucursales/${principal.id}`, {
      method: 'PUT',
      body: JSON.stringify({ nombre: '   ', estado: 'Activa' }),
    }, ownerAToken);
    assert.equal(nombreVacio.response.status, 400, JSON.stringify(nombreVacio.body));

    const crearSucursal = await api('/api/sucursales', {
      method: 'POST',
      body: JSON.stringify({ nombre: 'Sucursal Norte', codigo: 'NORTE' }),
    }, ownerAToken);
    assert.equal(crearSucursal.response.status, 201, JSON.stringify(crearSucursal.body));
    const sucursalNorteId = Number(crearSucursal.body.id);

    const duplicada = await api('/api/sucursales', {
      method: 'POST',
      body: JSON.stringify({ nombre: 'Otro local', codigo: 'NORTE' }),
    }, ownerAToken);
    assert.equal(duplicada.response.status, 409, JSON.stringify(duplicada.body));

    const temporal = await api('/api/sucursales', {
      method: 'POST',
      body: JSON.stringify({ nombre: 'Sucursal temporal', codigo: 'TEMPORAL' }),
    }, ownerAToken);
    assert.equal(temporal.response.status, 201, JSON.stringify(temporal.body));
    const desactivarTemporal = await api(`/api/sucursales/${temporal.body.id}`, {
      method: 'PUT',
      body: JSON.stringify({ nombre: 'Sucursal temporal', direccion: 'Zona de prueba', telefono: '809-555-0100', estado: 'Inactiva' }),
    }, ownerAToken);
    assert.equal(desactivarTemporal.response.status, 204, JSON.stringify(desactivarTemporal.body));
    const sucursalesActualizadas = await api('/api/sucursales', {}, ownerAToken);
    const temporalActualizada = sucursalesActualizadas.body.find((row: JsonObject) => Number(row.id) === Number(temporal.body.id));
    assert.equal(temporalActualizada?.estado, 'Inactiva');
    assert.equal(temporalActualizada?.telefono, '809-555-0100');

    const sinPermisoTransferencias = await api('/api/transferencias', {}, employeeBToken);
    assert.equal(sinPermisoTransferencias.response.status, 403, JSON.stringify(sinPermisoTransferencias.body));

    const asignarEmpleado = await api(`/api/miembros/${employeeBMembershipId}/sucursales`, {
      method: 'PUT',
      body: JSON.stringify({ sucursalIds: [Number(principal.id), sucursalNorteId], predeterminadaId: sucursalNorteId }),
    }, ownerAToken);
    assert.equal(asignarEmpleado.response.status, 204, JSON.stringify(asignarEmpleado.body));

    const permisoSolicitar = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ rol: 'empleado', permisos: ['productos.ver', 'transferencias.solicitar'], estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(permisoSolicitar.response.status, 204, JSON.stringify(permisoSolicitar.body));

    const productoAjeno = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Producto de otra empresa', precio_venta: 90,
        stock_minimo: 0, estado: 'Activo',
      }),
    }, ownerBToken);
    assert.equal(productoAjeno.response.status, 201, JSON.stringify(productoAjeno.body));

    const transferenciaAjena = await api('/api/transferencias', {
      method: 'POST',
      body: JSON.stringify({
        sucursalOrigenId: Number(principal.id),
        items: [{ producto_id: Number(productoAjeno.body.id), cantidad: 1 }],
      }),
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, ownerAToken);
    assert.equal(transferenciaAjena.response.status, 400, JSON.stringify(transferenciaAjena.body));

    const producto = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Producto transferible', precio_venta: 250,
        stock_minimo: 1, estado: 'Activo',
      }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(producto.response.status, 201, JSON.stringify(producto.body));

    const entrada = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({
        fecha: '2026-08-10', producto_id: producto.body.id,
        cantidad: 8, precio_compra_historico: 100,
      }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(entrada.response.status, 201, JSON.stringify(entrada.body));

    const solicitudEmpleado = await api('/api/transferencias', {
      method: 'POST',
      body: JSON.stringify({
        sucursalOrigenId: Number(principal.id),
        items: [{ producto_id: Number(producto.body.id), cantidad: 1 }],
      }),
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, employeeBToken);
    assert.equal(solicitudEmpleado.response.status, 201, JSON.stringify(solicitudEmpleado.body));

    const gestionarSinPermiso = await api(`/api/transferencias/${solicitudEmpleado.body.id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ accion: 'rechazar' }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, employeeBToken);
    assert.equal(gestionarSinPermiso.response.status, 403, JSON.stringify(gestionarSinPermiso.body));

    const cancelarPropia = await api(`/api/transferencias/${solicitudEmpleado.body.id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ accion: 'cancelar' }),
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, employeeBToken);
    assert.equal(cancelarPropia.response.status, 204, JSON.stringify(cancelarPropia.body));

    const disponibilidadInicial = await api(
      `/api/productos/${producto.body.id}/disponibilidad-sucursales`,
      {},
      ownerAToken
    );
    assert.equal(disponibilidadInicial.response.status, 200, JSON.stringify(disponibilidadInicial.body));
    assert.equal(Number(disponibilidadInicial.body.find((row: JsonObject) => Number(row.sucursal_id) === Number(principal.id)).fisico), 8);
    assert.equal(Number(disponibilidadInicial.body.find((row: JsonObject) => Number(row.sucursal_id) === sucursalNorteId).fisico), 0);

    const segundoProducto = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Segundo producto transferible', precio_venta: 175,
        stock_minimo: 1, estado: 'Activo',
      }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(segundoProducto.response.status, 201, JSON.stringify(segundoProducto.body));

    const segundaEntrada = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({
        fecha: '2026-08-10', producto_id: segundoProducto.body.id,
        cantidad: 5, precio_compra_historico: 70,
      }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(segundaEntrada.response.status, 201, JSON.stringify(segundaEntrada.body));

    const cotizacionPrincipal = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente aislamiento sucursal',
        telefono: '8095550101',
        fecha: '2026-08-10',
        items: [{ producto_id: Number(producto.body.id), cantidad: 1, precio_unitario_historico: 250 }],
      }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(cotizacionPrincipal.response.status, 200, JSON.stringify(cotizacionPrincipal.body));

    const errorOtraSucursal = await withSchemaClient(async (client) => {
      await client.query('begin');
      try {
        await client.query('set local role authenticated');
        await client.query("select set_config('request.jwt.claim.role','authenticated',true)");
        await client.query("select set_config('request.jwt.claim.sub',$1,true)", [ownerAId]);
        await client.query("select set_config('app.sucursal_id',$1,true)", [String(sucursalNorteId)]);
        await client.query(
          'select public.aplicar_precios_documento_interno($1,$2,$3,$4::jsonb)',
          ['cotizacion', cotizacionPrincipal.body.numero, '2026-08-10', JSON.stringify([
            { producto_id: Number(producto.body.id), cantidad: 1, precio_unitario_historico: 250, descripcion_linea: null },
          ])]
        );
        await client.query('rollback');
        return '';
      } catch (err: any) {
        await client.query('rollback');
        return String(err?.message ?? err);
      }
    });
    assert.match(errorOtraSucursal, /no pertenece a la sucursal activa/i);

    const solicitud = await api('/api/transferencias', {
      method: 'POST',
      body: JSON.stringify({
        sucursalOrigenId: Number(principal.id),
        items: [
          { producto_id: Number(producto.body.id), cantidad: 3 },
          { producto_id: Number(segundoProducto.body.id), cantidad: 4 },
        ],
        observaciones: 'Reposición semanal de exhibición',
        enviar: false,
      }),
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, ownerAToken);
    assert.equal(solicitud.response.status, 201, JSON.stringify(solicitud.body));
    assert.equal(solicitud.body.estado, 'Borrador');

    const borradorOcultoEnOrigen = await api('/api/transferencias', {
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(borradorOcultoEnOrigen.response.status, 200, JSON.stringify(borradorOcultoEnOrigen.body));
    assert.equal(borradorOcultoEnOrigen.body.some((row: JsonObject) => Number(row.id) === Number(solicitud.body.id)), false);

    const borradorOcultoAOtroEmpleado = await api('/api/transferencias', {
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, employeeBToken);
    assert.equal(borradorOcultoAOtroEmpleado.response.status, 200, JSON.stringify(borradorOcultoAOtroEmpleado.body));
    assert.equal(borradorOcultoAOtroEmpleado.body.some((row: JsonObject) => Number(row.id) === Number(solicitud.body.id)), false);

    const editarBorradorAjeno = await api(`/api/transferencias/${solicitud.body.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        sucursalOrigenId: Number(principal.id),
        items: [{ producto_id: Number(producto.body.id), cantidad: 1 }],
        enviar: true,
      }),
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, employeeBToken);
    assert.equal(editarBorradorAjeno.response.status, 403, JSON.stringify(editarBorradorAjeno.body));

    const editarYEnviarBorrador = await api(`/api/transferencias/${solicitud.body.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        sucursalOrigenId: Number(principal.id),
        items: [
          { producto_id: Number(producto.body.id), cantidad: 3 },
          { producto_id: Number(segundoProducto.body.id), cantidad: 2 },
        ],
        observaciones: 'Reposición semanal confirmada',
        enviar: true,
      }),
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, ownerAToken);
    assert.equal(editarYEnviarBorrador.response.status, 204, JSON.stringify(editarYEnviarBorrador.body));

    const transferenciaEnOrigen = await api('/api/transferencias', {
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    const solicitudEnviada = transferenciaEnOrigen.body.find((row: JsonObject) => Number(row.id) === Number(solicitud.body.id));
    assert.equal(solicitudEnviada?.estado, 'Solicitada');
    assert.equal(solicitudEnviada?.detalles?.length, 2);
    const detalleSolicitud = solicitudEnviada.detalles.find((row: JsonObject) => Number(row.producto_id) === Number(producto.body.id));
    const segundoDetalle = solicitudEnviada.detalles.find((row: JsonObject) => Number(row.producto_id) === Number(segundoProducto.body.id));
    assert.ok(detalleSolicitud);
    assert.ok(segundoDetalle);

    const aprobarSinRespuesta = await api(`/api/transferencias/${solicitud.body.id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ accion: 'aprobar', cantidades: { [String(detalleSolicitud.id)]: 2, [String(segundoDetalle.id)]: 2 } }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(aprobarSinRespuesta.response.status, 400, JSON.stringify(aprobarSinRespuesta.body));
    assert.match(aprobarSinRespuesta.body.error.message, /respuesta/i);

    const aprobarParcial = await api(`/api/transferencias/${solicitud.body.id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ accion: 'aprobar', respuesta: 'Podemos suplir parcialmente los productos solicitados.', cantidades: { [String(detalleSolicitud.id)]: 2, [String(segundoDetalle.id)]: 2 } }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(aprobarParcial.response.status, 204, JSON.stringify(aprobarParcial.body));

    const solicitudRespondida = await api('/api/transferencias', { headers: { 'X-Sucursal-Id': String(sucursalNorteId) } }, ownerAToken);
    assert.equal(solicitudRespondida.response.status, 200, JSON.stringify(solicitudRespondida.body));
    assert.equal(solicitudRespondida.body.find((row: JsonObject) => Number(row.id) === Number(solicitud.body.id))?.respuesta, 'Podemos suplir parcialmente los productos solicitados.');

    const despachar = await api(`/api/transferencias/${solicitud.body.id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ accion: 'despachar' }),
      headers: { 'X-Sucursal-Id': String(principal.id) },
    }, ownerAToken);
    assert.equal(despachar.response.status, 204, JSON.stringify(despachar.body));

    const recibir = await api(`/api/transferencias/${solicitud.body.id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ accion: 'recibir' }),
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, ownerAToken);
    assert.equal(recibir.response.status, 204, JSON.stringify(recibir.body));

    const disponibilidadFinal = await api(
      `/api/productos/${producto.body.id}/disponibilidad-sucursales`,
      {},
      ownerAToken
    );
    assert.equal(Number(disponibilidadFinal.body.find((row: JsonObject) => Number(row.sucursal_id) === Number(principal.id)).fisico), 6);
    assert.equal(Number(disponibilidadFinal.body.find((row: JsonObject) => Number(row.sucursal_id) === sucursalNorteId).fisico), 2);

    const disponibilidadSegundoProducto = await api(
      `/api/productos/${segundoProducto.body.id}/disponibilidad-sucursales`,
      {},
      ownerAToken
    );
    assert.equal(Number(disponibilidadSegundoProducto.body.find((row: JsonObject) => Number(row.sucursal_id) === Number(principal.id)).fisico), 3);
    assert.equal(Number(disponibilidadSegundoProducto.body.find((row: JsonObject) => Number(row.sucursal_id) === sucursalNorteId).fisico), 2);

    const transferenciasNorte = await api('/api/transferencias', {
      headers: { 'X-Sucursal-Id': String(sucursalNorteId) },
    }, ownerAToken);
    const completada = transferenciasNorte.body.find((row: JsonObject) => Number(row.id) === Number(solicitud.body.id));
    assert.equal(completada?.estado, 'Completada');

    const restaurarPredeterminada = await api(`/api/miembros/${employeeBMembershipId}/sucursales`, {
      method: 'PUT',
      body: JSON.stringify({ sucursalIds: [Number(principal.id), sucursalNorteId], predeterminadaId: Number(principal.id) }),
    }, ownerAToken);
    assert.equal(restaurarPredeterminada.response.status, 204, JSON.stringify(restaurarPredeterminada.body));
  });
});

describe('agenda por responsable', () => {
  test('evita solapamientos del mismo recurso y permite horarios simultáneos para recursos distintos', async () => {
    const base = {
      cliente_id: null,
      producto_id: null,
      fecha: '2026-09-15',
      estado: 'Pendiente',
      observaciones: 'Validación de agenda',
      recordatorio_minutos: 30,
    };
    const primera = await api('/api/citas', {
      method: 'POST',
      body: JSON.stringify({ ...base, titulo: 'Consulta Ana', responsable: 'Ana', hora_inicio: '09:00', hora_fin: '10:00' }),
    }, ownerAToken);
    assert.equal(primera.response.status, 201, JSON.stringify(primera.body));
    assert.equal(primera.body.responsable, 'Ana');
    assert.equal(Number(primera.body.recordatorio_minutos), 30);

    const solapada = await api('/api/citas', {
      method: 'POST',
      body: JSON.stringify({ ...base, titulo: 'Conflicto Ana', responsable: ' ana ', hora_inicio: '09:30', hora_fin: '10:30' }),
    }, ownerAToken);
    assert.equal(solapada.response.status, 409, JSON.stringify(solapada.body));
    assert.match(solapada.body.error.message, /otra cita/i);

    const otroRecurso = await api('/api/citas', {
      method: 'POST',
      body: JSON.stringify({ ...base, titulo: 'Consulta Luis', responsable: 'Luis', hora_inicio: '09:30', hora_fin: '10:30' }),
    }, ownerAToken);
    assert.equal(otroRecurso.response.status, 201, JSON.stringify(otroRecurso.body));
  });
});

describe('integridad comercial', () => {
  test('permite descuentos hasta el costo y evita dobles movimientos de stock', async () => {
    const product = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Producto ciclo documental', precio_venta: 100,
        stock_minimo: 1, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(product.response.status, 201, JSON.stringify(product.body));

    const entry = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({
        fecha: '2026-08-10', producto_id: product.body.id,
        cantidad: 10, precio_compra_historico: 40,
      }),
    }, ownerAToken);
    assert.equal(entry.response.status, 201, JSON.stringify(entry.body));

    const quoteBajoCosto = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente ciclo', telefono: '8095551111', fecha: '2026-08-10',
        items: [{ producto_id: product.body.id, cantidad: 4, precio_unitario_historico: 0.01 }],
      }),
    }, ownerAToken);
    assert.equal(quoteBajoCosto.response.status, 400, JSON.stringify(quoteBajoCosto.body));
    assert.match(quoteBajoCosto.body.error.message, /menor que su costo/i);

    const quoteSobreLista = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente ciclo', telefono: '8095551111', fecha: '2026-08-10',
        items: [{ producto_id: product.body.id, cantidad: 4, precio_unitario_historico: 101 }],
      }),
    }, ownerAToken);
    assert.equal(quoteSobreLista.response.status, 400, JSON.stringify(quoteSobreLista.body));
    assert.match(quoteSobreLista.body.error.message, /superar su precio de venta/i);

    const quote = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente ciclo', telefono: '8095551111', fecha: '2026-08-10',
        items: [{ producto_id: product.body.id, cantidad: 4, precio_unitario_historico: 60 }],
      }),
    }, ownerAToken);
    assert.equal(quote.response.status, 200, JSON.stringify(quote.body));

    const quotes = await api('/api/cotizaciones', {}, ownerAToken);
    const savedQuote = quotes.body.find((row: JsonObject) => row.numero_cotizacion === quote.body.numero);
    assert.equal(Number(savedQuote.total), 240);

    const approve = await api(`/api/cotizaciones/${savedQuote.id}/estado`, {
      method: 'PUT', body: JSON.stringify({ estado: 'Aprobada' }),
    }, ownerAToken);
    assert.equal(approve.response.status, 204, JSON.stringify(approve.body));

    const productsAfterApproval = await api('/api/productos', {}, ownerAToken);
    assert.equal(Number(productsAfterApproval.body.find((row: JsonObject) => row.id === product.body.id).cantidad_disponible), 10);

    const invoice = await api(`/api/facturas/desde-cotizacion/${savedQuote.id}`, { method: 'POST' }, ownerAToken);
    assert.equal(invoice.response.status, 200, JSON.stringify(invoice.body));

    const productsAfterInvoice = await api('/api/productos', {}, ownerAToken);
    assert.equal(Number(productsAfterInvoice.body.find((row: JsonObject) => row.id === product.body.id).cantidad_disponible), 6);

    const changeLinked = await api(`/api/cotizaciones/${savedQuote.id}/estado`, {
      method: 'PUT', body: JSON.stringify({ estado: 'Rechazada' }),
    }, ownerAToken);
    assert.equal(changeLinked.response.status, 400, JSON.stringify(changeLinked.body));

    const deleteLinked = await api(`/api/cotizaciones/${savedQuote.id}`, { method: 'DELETE' }, ownerAToken);
    assert.equal(deleteLinked.response.status, 400, JSON.stringify(deleteLinked.body));

    const invoices = await api('/api/facturas', {}, ownerAToken);
    const savedInvoice = invoices.body.find((row: JsonObject) => row.numero_factura === invoice.body.numero);
    assert.equal(Number(savedInvoice.total), 240);
    const annulWithoutReason = await api(`/api/facturas/${savedInvoice.id}/anular`, { method: 'PUT' }, ownerAToken);
    assert.equal(annulWithoutReason.response.status, 400, JSON.stringify(annulWithoutReason.body));
    const annulDerived = await api(`/api/facturas/${savedInvoice.id}/anular`, {
      method: 'PUT', body: JSON.stringify({ motivo: 'Precio cargado por error' }),
    }, ownerAToken);
    assert.equal(annulDerived.response.status, 204, JSON.stringify(annulDerived.body));

    const productsAfterDerivedAnnul = await api('/api/productos', {}, ownerAToken);
    assert.equal(Number(productsAfterDerivedAnnul.body.find((row: JsonObject) => row.id === product.body.id).cantidad_disponible), 10);

    const archiveByEmployee = await api(`/api/facturas/${savedInvoice.id}/archivo`, {
      method: 'PUT', body: JSON.stringify({ archivar: true, motivo: 'Intento sin rol de dueño' }),
    }, employeeAToken);
    assert.equal(archiveByEmployee.response.status, 400, JSON.stringify(archiveByEmployee.body));
    const archive = await api(`/api/facturas/${savedInvoice.id}/archivo`, {
      method: 'PUT', body: JSON.stringify({ archivar: true, motivo: 'Ocultar documento corregido del listado activo' }),
    }, ownerAToken);
    assert.equal(archive.response.status, 204, JSON.stringify(archive.body));
    const archivedInvoices = await api('/api/facturas', {}, ownerAToken);
    assert.equal(archivedInvoices.body.find((row: JsonObject) => Number(row.id) === Number(savedInvoice.id)).archivada, true);
    const restore = await api(`/api/facturas/${savedInvoice.id}/archivo`, {
      method: 'PUT', body: JSON.stringify({ archivar: false, motivo: 'Comprobar restauración del historial' }),
    }, ownerAToken);
    assert.equal(restore.response.status, 204, JSON.stringify(restore.body));

    const replacementWithoutReopen = await api(`/api/facturas/desde-cotizacion/${savedQuote.id}`, { method: 'POST' }, ownerAToken);
    assert.equal(replacementWithoutReopen.response.status, 400, JSON.stringify(replacementWithoutReopen.body));
    const reopen = await api(`/api/cotizaciones/${savedQuote.id}/reabrir`, {
      method: 'PUT', body: JSON.stringify({ motivo: 'Corregir el precio acordado' }),
    }, ownerAToken);
    assert.equal(reopen.response.status, 204, JSON.stringify(reopen.body));
    const reapprove = await api(`/api/cotizaciones/${savedQuote.id}/estado`, {
      method: 'PUT', body: JSON.stringify({ estado: 'Aprobada' }),
    }, ownerAToken);
    assert.equal(reapprove.response.status, 204, JSON.stringify(reapprove.body));
    const replacement = await api(`/api/facturas/desde-cotizacion/${savedQuote.id}`, { method: 'POST' }, ownerAToken);
    assert.equal(replacement.response.status, 200, JSON.stringify(replacement.body));
    assert.notEqual(replacement.body.numero, invoice.body.numero);

    const posBajoCosto = await api('/api/facturas/pos', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente POS', telefono: '8095552222', fecha: '2026-08-10',
        items: [{ producto_id: product.body.id, cantidad: 2, precio_unitario_historico: -500 }],
      }),
    }, ownerAToken);
    assert.equal(posBajoCosto.response.status, 400, JSON.stringify(posBajoCosto.body));

    const pos = await api('/api/facturas/pos', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente POS', telefono: '8095552222', fecha: '2026-08-10',
        items: [{ producto_id: product.body.id, cantidad: 2, precio_unitario_historico: 50 }],
      }),
    }, ownerAToken);
    assert.equal(pos.response.status, 200, JSON.stringify(pos.body));
    await withSchemaClient(async (client) => {
      const { rows } = await client.query(
        `select c.nombre,c.telefono,c.datos_cifrados,c.telefono_hash
           from facturas f join clientes c on c.id=f.cliente_id
          where f.empresa_id=$1 and f.numero_factura=$2`,
        [empresaAId, pos.body.numero]
      );
      assert.match(rows[0]?.datos_cifrados ?? '', /^pymex:v1:/);
      assert.ok(rows[0]?.telefono_hash);
      assert.equal(rows[0].datos_cifrados.includes('Cliente POS'), false);
      assert.equal(rows[0].nombre, '[dato cifrado]');
      assert.equal(rows[0].telefono, '[dato cifrado]');
    });

    const invoicesAfterPos = await api('/api/facturas', {}, ownerAToken);
    const savedPos = invoicesAfterPos.body.find((row: JsonObject) => row.numero_factura === pos.body.numero);
    assert.equal(Number(savedPos.total), 100);
    assert.equal(savedPos.aplica_itbis, false);
    assert.equal(Number(savedPos.itbis), 0);
    assert.equal(Number(savedPos.total), Number(savedPos.subtotal));
    const payment = await api(`/api/facturas/${savedPos.id}/pagos`, {
      method: 'POST',
      body: JSON.stringify({ monto: 50, metodoPago: 'Efectivo', fecha: '2026-08-10' }),
    }, ownerAToken);
    assert.equal(payment.response.status, 201, JSON.stringify(payment.body));
    const annulPos = await api(`/api/facturas/${savedPos.id}/anular`, {
      method: 'PUT', body: JSON.stringify({ motivo: 'Venta directa registrada por error' }),
    }, ownerAToken);
    assert.equal(annulPos.response.status, 204, JSON.stringify(annulPos.body));

    const productsAfterPosAnnul = await api('/api/productos', {}, ownerAToken);
    assert.equal(Number(productsAfterPosAnnul.body.find((row: JsonObject) => row.id === product.body.id).cantidad_disponible), 6);
    const paymentsAfterAnnul = await api('/api/factura-pagos', {}, ownerAToken);
    const annulledPayment = paymentsAfterAnnul.body.find((row: JsonObject) => Number(row.id) === Number(payment.body.id));
    assert.equal(annulledPayment.estado, 'Anulado');
    const deleteAnnulledPayment = await api(`/api/facturas/pagos/${payment.body.id}`, { method: 'DELETE' }, ownerAToken);
    assert.equal(deleteAnnulledPayment.response.status, 405, JSON.stringify(deleteAnnulledPayment.body));
    const invoicesAfterAnnul = await api('/api/facturas', {}, ownerAToken);
    const annulledPos = invoicesAfterAnnul.body.find((row: JsonObject) => Number(row.id) === Number(savedPos.id));
    assert.equal(Number(annulledPos.pagado), 0);
    assert.equal(Number(annulledPos.saldo_pendiente), 0);
  });

  test('la cotización pública respeta el costo y solo factura mueve stock', async () => {
    const product = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Producto público con margen corto', precio_venta: 60,
        stock_minimo: 1, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(product.response.status, 201, JSON.stringify(product.body));

    const entry = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({
        fecha: '2026-08-10', producto_id: product.body.id,
        cantidad: 30, precio_compra_historico: 55,
      }),
    }, ownerAToken);
    assert.equal(entry.response.status, 201, JSON.stringify(entry.body));

    const quote = await api('/api/cotizaciones/publica', {
      method: 'POST',
      body: JSON.stringify({
        empresaId: empresaAId, nombre: 'Cliente público', telefono: '8095559999', fecha: '2026-08-10',
        items: [{ producto_id: product.body.id, cantidad: 24 }],
      }),
    });
    assert.equal(quote.response.status, 200, JSON.stringify(quote.body));
    await withSchemaClient(async (client) => {
      const { rows } = await client.query(
        `select c.nombre,c.telefono,c.datos_cifrados,c.telefono_hash
           from cotizaciones q join clientes c on c.id=q.cliente_id
          where q.empresa_id=$1 and q.numero_cotizacion=$2`,
        [empresaAId, quote.body.numero]
      );
      assert.match(rows[0]?.datos_cifrados ?? '', /^pymex:v1:/);
      assert.ok(rows[0]?.telefono_hash);
      assert.equal(rows[0].datos_cifrados.includes('Cliente público'), false);
      assert.equal(rows[0].nombre, '[dato cifrado]');
      assert.equal(rows[0].telefono, '[dato cifrado]');
    });

    const quotes = await api('/api/cotizaciones', {}, ownerAToken);
    const savedQuote = quotes.body.find((row: JsonObject) => row.numero_cotizacion === quote.body.numero);
    assert.equal(savedQuote.aplica_itbis, false);
    assert.equal(Number(savedQuote.itbis), 0);
    assert.equal(Number(savedQuote.total), Number(savedQuote.subtotal));
    const details = await api('/api/cotizacion-detalles', {}, ownerAToken);
    const detail = details.body.find((row: JsonObject) => Number(row.cotizacion_id) === Number(savedQuote.id));
    assert.equal(Number(detail.precio_unitario_historico), 55);

    const afterQuote = await api('/api/productos', {}, ownerAToken);
    const quotedProduct = afterQuote.body.find((row: JsonObject) => Number(row.id) === Number(product.body.id));
    assert.equal(Number(quotedProduct.cantidad_disponible), 30);
    assert.equal(Number(quotedProduct.stock_reservado), 0);

    const approve = await api(`/api/cotizaciones/${savedQuote.id}/estado`, {
      method: 'PUT', body: JSON.stringify({ estado: 'Aprobada' }),
    }, ownerAToken);
    assert.equal(approve.response.status, 204, JSON.stringify(approve.body));
    const afterApproval = await api('/api/productos', {}, ownerAToken);
    assert.equal(Number(afterApproval.body.find((row: JsonObject) => Number(row.id) === Number(product.body.id)).cantidad_disponible), 30);

    const invoice = await api(`/api/facturas/desde-cotizacion/${savedQuote.id}`, { method: 'POST' }, ownerAToken);
    assert.equal(invoice.response.status, 200, JSON.stringify(invoice.body));
    const afterInvoice = await api('/api/productos', {}, ownerAToken);
    assert.equal(Number(afterInvoice.body.find((row: JsonObject) => Number(row.id) === Number(product.body.id)).cantidad_disponible), 6);
  });

  test('rechaza cantidades no positivas', async () => {
    const products = await api('/api/productos', {}, ownerAToken);
    const product = products.body.find((row: JsonObject) => row.nombre === 'Producto ciclo documental');
    const quote = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente inválido', telefono: '8095553333', fecha: '2026-08-10',
        items: [{ producto_id: product.id, cantidad: -2, precio_unitario_historico: -1000 }],
      }),
    }, ownerAToken);
    assert.equal(quote.response.status, 400, JSON.stringify(quote.body));
    assert.match(quote.body.error.message, /mayores que cero/i);
  });

  test('estructura nombre comercial, RNC y persona de contacto sin mezclar empresas', async () => {
    const created = await api('/api/clientes', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Distribuidora Central SRL', rnc: '1-31-12345-6',
        personaContacto: 'María Pérez', telefono: '+1 (809) 555-4400',
        correo: 'VENTAS@CENTRAL.TEST', direccion: 'Santo Domingo',
      }),
    }, ownerAToken);
    assert.equal(created.response.status, 201, JSON.stringify(created.body));
    assert.equal(created.body.nombre, 'Distribuidora Central SRL');
    assert.equal(created.body.rnc, '131123456');
    assert.equal(created.body.persona_contacto, 'María Pérez');
    assert.equal(created.body.correo, 'ventas@central.test');
    assert.equal('datos_cifrados' in created.body, false);
    assert.equal('rnc_hash' in created.body, false);
    const encryptedA = await withSchemaClient(async (client) => (
      await client.query('select nombre,telefono,rnc,correo,direccion,datos_cifrados,rnc_hash,telefono_hash from clientes where id=$1', [created.body.id])
    ).rows[0]);
    assert.match(encryptedA.datos_cifrados, /^pymex:v1:/);
    assert.ok(encryptedA.rnc_hash);
    assert.ok(encryptedA.telefono_hash);
    assert.equal(encryptedA.datos_cifrados.includes('Distribuidora Central SRL'), false);
    assert.equal(encryptedA.nombre, '[dato cifrado]');
    assert.equal(encryptedA.telefono, '[dato cifrado]');
    assert.equal(encryptedA.rnc, null);
    assert.equal(encryptedA.correo, null);
    assert.equal(encryptedA.direccion, null);

    const duplicate = await api('/api/clientes', {
      method: 'POST', body: JSON.stringify({ nombre: 'Otra empresa', rnc: '131123456', telefono: '8095554401' }),
    }, ownerAToken);
    assert.equal(duplicate.response.status, 409, JSON.stringify(duplicate.body));

    const sameRncOtherCompany = await api('/api/clientes', {
      method: 'POST', body: JSON.stringify({ nombre: 'Cliente Empresa B', rnc: '131123456', telefono: '8095554402' }),
    }, ownerBToken);
    assert.equal(sameRncOtherCompany.response.status, 201, JSON.stringify(sameRncOtherCompany.body));
    const encryptedB = await withSchemaClient(async (client) => (
      await client.query('select rnc_hash from clientes where id=$1', [sameRncOtherCompany.body.id])
    ).rows[0]);
    assert.notEqual(encryptedA.rnc_hash, encryptedB.rnc_hash);

    const invalidPhone = await api('/api/clientes', {
      method: 'POST', body: JSON.stringify({ nombre: 'Teléfono inválido', telefono: '12AB' }),
    }, ownerAToken);
    assert.equal(invalidPhone.response.status, 400, JSON.stringify(invalidPhone.body));
    const misplacedPrefix = await api('/api/clientes', {
      method: 'POST', body: JSON.stringify({ nombre: 'Prefijo inválido', telefono: '809+555+4403' }),
    }, ownerAToken);
    assert.equal(misplacedPrefix.response.status, 400, JSON.stringify(misplacedPrefix.body));
    const invalidRnc = await api('/api/clientes', {
      method: 'POST', body: JSON.stringify({ nombre: 'RNC inválido', rnc: 'ABC-123', telefono: '8095554403' }),
    }, ownerAToken);
    assert.equal(invalidRnc.response.status, 400, JSON.stringify(invalidRnc.body));

    const updated = await api(`/api/clientes/${created.body.id}`, {
      method: 'PUT', body: JSON.stringify({
        nombre: 'Distribuidora Central Renovada', rnc: '131123456',
        personaContacto: 'José Gómez', telefono: '829-555-4400', correo: '', direccion: '',
      }),
    }, ownerAToken);
    assert.equal(updated.response.status, 204, JSON.stringify(updated.body));
    const clients = await api('/api/clientes', {}, ownerAToken);
    const saved = clients.body.find((row: JsonObject) => Number(row.id) === Number(created.body.id));
    assert.equal(saved.nombre, 'Distribuidora Central Renovada');
    assert.equal(saved.persona_contacto, 'José Gómez');
    assert.equal(saved.telefono, '829-555-4400');
  });

  test('cifra datos de proveedores sin exponer metadatos criptográficos', async () => {
    const created = await api('/api/proveedores', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Laura Méndez', empresa: 'Suministros Privados SRL',
        telefono: '8095558811', correo: 'laura@privado.test', direccion: 'Santo Domingo',
      }),
    }, ownerAToken);
    assert.equal(created.response.status, 201, JSON.stringify(created.body));
    assert.equal('datos_cifrados' in created.body, false);
    assert.equal('correo_hash' in created.body, false);

    await withSchemaClient(async (client) => {
      const { rows } = await client.query(
        'select nombre,empresa,telefono,correo,direccion,datos_cifrados,telefono_hash,correo_hash from proveedores where id=$1',
        [created.body.id]
      );
      assert.match(rows[0]?.datos_cifrados ?? '', /^pymex:v1:/);
      assert.ok(rows[0]?.telefono_hash);
      assert.ok(rows[0]?.correo_hash);
      assert.equal(rows[0].datos_cifrados.includes('Suministros Privados SRL'), false);
      assert.equal(rows[0].nombre, '[dato cifrado]');
      assert.equal(rows[0].empresa, '[dato cifrado]');
      assert.equal(rows[0].telefono, '[dato cifrado]');
      assert.equal(rows[0].correo, null);
      assert.equal(rows[0].direccion, null);
    });

    const providers = await api('/api/proveedores', {}, ownerAToken);
    const saved = providers.body.find((row: JsonObject) => Number(row.id) === Number(created.body.id));
    assert.equal(saved.empresa, 'Suministros Privados SRL');
    assert.equal('datos_cifrados' in saved, false);
  });

  test('reutiliza el cliente seleccionado sin fusionar personas por nombre', async () => {
    const client = await api('/api/clientes', {
      method: 'POST',
      body: JSON.stringify({ nombres: 'Ana María', apellidos: 'Pérez Soto', telefono: '8095554444' }),
    }, ownerAToken);
    assert.equal(client.response.status, 201, JSON.stringify(client.body));
    assert.equal(client.body.nombre, 'Ana María Pérez Soto');

    const before = await api('/api/clientes', {}, ownerAToken);
    const products = await api('/api/productos', {}, ownerAToken);
    const product = products.body.find((row: JsonObject) => row.nombre === 'Producto ciclo documental');
    const quote = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        clienteId: client.body.id,
        nombre: client.body.nombre,
        telefono: client.body.telefono,
        fecha: '2026-08-10',
        items: [{ producto_id: product.id, cantidad: 1, precio_unitario_historico: 100 }],
      }),
    }, ownerAToken);
    assert.equal(quote.response.status, 200, JSON.stringify(quote.body));
    const after = await api('/api/clientes', {}, ownerAToken);
    assert.equal(after.body.length, before.body.length);
    const quotes = await api('/api/cotizaciones', {}, ownerAToken);
    assert.equal(Number(quotes.body.find((row: JsonObject) => row.numero_cotizacion === quote.body.numero).cliente_id), Number(client.body.id));

    const invoice = await api('/api/facturas/pos', {
      method: 'POST',
      body: JSON.stringify({
        clienteId: client.body.id,
        nombre: client.body.nombre,
        telefono: client.body.telefono,
        fecha: '2026-08-10',
        items: [{ producto_id: product.id, cantidad: 1, precio_unitario_historico: 100 }],
      }),
    }, ownerAToken);
    assert.equal(invoice.response.status, 200, JSON.stringify(invoice.body));
    const afterInvoice = await api('/api/clientes', {}, ownerAToken);
    assert.equal(afterInvoice.body.length, before.body.length);
    const invoices = await api('/api/facturas', {}, ownerAToken);
    assert.equal(Number(invoices.body.find((row: JsonObject) => row.numero_factura === invoice.body.numero).cliente_id), Number(client.body.id));
  });

  test('generaliza servicios por línea y aplica anticipos sin duplicar cobros', async () => {
    const service = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Servicio', nombre: 'Consultoría especializada', precio_venta: 0,
        costo_estimado: 120, stock_minimo: 0, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(service.response.status, 201, JSON.stringify(service.body));
    assert.equal(Number(service.body.precio_venta), 0);

    const hideCosts = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT', body: JSON.stringify({ rol: 'empleado', permisos: ['productos.ver'], estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(hideCosts.response.status, 204, JSON.stringify(hideCosts.body));
    const productsWithoutCosts = await api('/api/productos', {}, employeeBToken);
    assert.equal(Number(productsWithoutCosts.body.find((row: JsonObject) => Number(row.id) === Number(service.body.id)).costo_estimado), 0);
    await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT', body: JSON.stringify({ rol: 'empleado', permisos: ['productos.ver', 'productos.editar'], estado: 'Activo' }),
    }, ownerAToken);
    const editWithoutCostPermission = await api(`/api/productos/${service.body.id}`, {
      method: 'PUT', body: JSON.stringify({ nombre: service.body.nombre, categoria: service.body.categoria, precio_venta: 200, costo_estimado: 0, stock_minimo: 99, estado: 'Activo', imagen_url: null, descripcion: null }),
    }, employeeBToken);
    assert.equal(editWithoutCostPermission.response.status, 204, JSON.stringify(editWithoutCostPermission.body));
    const ownerProductsAfterRestrictedEdit = await api('/api/productos', {}, ownerAToken);
    const preservedService = ownerProductsAfterRestrictedEdit.body.find((row: JsonObject) => Number(row.id) === Number(service.body.id));
    assert.equal(Number(preservedService.costo_estimado), 120);
    assert.equal(Number(preservedService.stock_minimo), 0);
    const showCosts = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT', body: JSON.stringify({ rol: 'empleado', permisos: ['productos.ver', 'costos.ver'], estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(showCosts.response.status, 204, JSON.stringify(showCosts.body));
    const productsWithCosts = await api('/api/productos', {}, employeeBToken);
    assert.equal(Number(productsWithCosts.body.find((row: JsonObject) => Number(row.id) === Number(service.body.id)).costo_estimado), 120);

    const longConceptObservation = 'Detalle completo del trabajo, materiales y condiciones. '.repeat(20);
    assert.ok(longConceptObservation.length > 500);
    const generalizedQuoteResult = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente servicios', telefono: '8095557878', fecha: '2026-08-12',
        items: [
          { producto_id: service.body.id, cantidad: 2, precio_unitario_historico: 350, descripcion_linea: longConceptObservation },
          { producto_id: service.body.id, cantidad: 3, precio_unitario_historico: 25, descripcion_linea: 'Tres sesiones de seguimiento' },
        ],
      }),
    }, ownerAToken);
    assert.equal(generalizedQuoteResult.response.status, 200, JSON.stringify(generalizedQuoteResult.body));
    const generalizedQuotes = await api('/api/cotizaciones', {}, ownerAToken);
    const generalizedQuote = generalizedQuotes.body.find((row: JsonObject) => row.numero_cotizacion === generalizedQuoteResult.body.numero);
    assert.equal(Number(generalizedQuote.total), 775);
    const generalizedDetailsResult = await api('/api/cotizacion-detalles', {}, ownerAToken);
    const generalizedDetails = generalizedDetailsResult.body.filter((row: JsonObject) => Number(row.cotizacion_id) === Number(generalizedQuote.id));
    assert.deepEqual(generalizedDetails.map((row: JsonObject) => Number(row.cantidad)), [2, 3]);
    assert.deepEqual(generalizedDetails.map((row: JsonObject) => row.descripcion_linea), [longConceptObservation.trim(), 'Tres sesiones de seguimiento']);
    assert.ok(generalizedDetails.every((row: JsonObject) => row.nombre_historico === 'Consultoría especializada'));
    const foreignDetails = await api('/api/cotizacion-detalles', {}, ownerBToken);
    assert.ok(generalizedDetails.every((detail: JsonObject) => !foreignDetails.body.some((row: JsonObject) => Number(row.id) === Number(detail.id))));
    await api(`/api/cotizaciones/${generalizedQuote.id}/estado`, { method: 'PUT', body: JSON.stringify({ estado: 'Aprobada' }) }, ownerAToken);
    const generalizedInvoiceResult = await api(`/api/facturas/desde-cotizacion/${generalizedQuote.id}`, { method: 'POST' }, ownerAToken);
    assert.equal(generalizedInvoiceResult.response.status, 200, JSON.stringify(generalizedInvoiceResult.body));
    const generalizedInvoices = await api('/api/facturas', {}, ownerAToken);
    const generalizedInvoice = generalizedInvoices.body.find((row: JsonObject) => row.numero_factura === generalizedInvoiceResult.body.numero);
    const generalizedInvoiceDetailsResult = await api('/api/factura-detalles', {}, ownerAToken);
    const generalizedInvoiceDetails = generalizedInvoiceDetailsResult.body.filter((row: JsonObject) => Number(row.factura_id) === Number(generalizedInvoice.id));
    assert.deepEqual(generalizedInvoiceDetails.map((row: JsonObject) => row.descripcion_linea), [longConceptObservation.trim(), 'Tres sesiones de seguimiento']);
    assert.deepEqual(generalizedInvoiceDetails.map((row: JsonObject) => Number(row.cantidad)), [2, 3]);

    const generalizedDirectInvoiceResult = await api('/api/facturas/pos', {
      method: 'POST', body: JSON.stringify({
        nombre: 'Cliente factura generalizada', telefono: '8095557880', fecha: '2026-08-12',
        items: [
          { producto_id: service.body.id, cantidad: 2, precio_unitario_historico: 40, descripcion_linea: 'Instalación inicial' },
          { producto_id: service.body.id, cantidad: 4, precio_unitario_historico: 10, descripcion_linea: 'Capacitación por usuario' },
        ],
      }),
    }, ownerAToken);
    assert.equal(generalizedDirectInvoiceResult.response.status, 200, JSON.stringify(generalizedDirectInvoiceResult.body));
    const directInvoicesGeneralized = await api('/api/facturas', {}, ownerAToken);
    const generalizedDirectInvoice = directInvoicesGeneralized.body.find((row: JsonObject) => row.numero_factura === generalizedDirectInvoiceResult.body.numero);
    assert.equal(Number(generalizedDirectInvoice.total), 120);
    const directDetailsGeneralized = await api('/api/factura-detalles', {}, ownerAToken);
    const generalizedDirectDetails = directDetailsGeneralized.body.filter((row: JsonObject) => Number(row.factura_id) === Number(generalizedDirectInvoice.id));
    assert.deepEqual(generalizedDirectDetails.map((row: JsonObject) => row.descripcion_linea), ['Instalación inicial', 'Capacitación por usuario']);

    const publicQuoteResult = await api('/api/cotizaciones/publica', {
      method: 'POST', body: JSON.stringify({
        empresaId: empresaAId, nombre: 'Cliente catálogo', telefono: '8095557881', fecha: '2026-08-12',
        items: [
          { producto_id: service.body.id, cantidad: 1, descripcion_linea: longConceptObservation },
          { producto_id: service.body.id, cantidad: 1, descripcion_linea: 'Instalación del segundo equipo' },
        ],
      }),
    });
    assert.equal(publicQuoteResult.response.status, 200, JSON.stringify(publicQuoteResult.body));
    const quotesAfterPublicConcepts = await api('/api/cotizaciones', {}, ownerAToken);
    const publicQuote = quotesAfterPublicConcepts.body.find((row: JsonObject) => row.numero_cotizacion === publicQuoteResult.body.numero);
    const detailsAfterPublicConcepts = await api('/api/cotizacion-detalles', {}, ownerAToken);
    const publicDetails = detailsAfterPublicConcepts.body.filter((row: JsonObject) => Number(row.cotizacion_id) === Number(publicQuote.id));
    assert.deepEqual(publicDetails.map((row: JsonObject) => row.descripcion_linea), [longConceptObservation.trim(), 'Instalación del segundo equipo']);

    const productsForObservation = await api('/api/productos', {}, ownerAToken);
    const physical = productsForObservation.body.find((row: JsonObject) => row.tipo === 'Producto' && row.estado === 'Activo' && Number(row.stock_disponible) > 0);
    assert.ok(physical, 'Se esperaba al menos un producto físico con disponibilidad.');
    const physicalInvoiceResult = await api('/api/facturas/pos', {
      method: 'POST', body: JSON.stringify({
        nombre: 'Cliente artículo detallado', telefono: '8095557882', fecha: '2026-08-12',
        items: [{
          producto_id: physical.id, cantidad: 1,
          precio_unitario_historico: Number(physical.precio_venta),
          descripcion_linea: 'Entregar en color negro, tamaño mediano',
        }],
      }),
    }, ownerAToken);
    assert.equal(physicalInvoiceResult.response.status, 200, JSON.stringify(physicalInvoiceResult.body));
    const invoicesAfterPhysicalObservation = await api('/api/facturas', {}, ownerAToken);
    const physicalInvoice = invoicesAfterPhysicalObservation.body.find((row: JsonObject) => row.numero_factura === physicalInvoiceResult.body.numero);
    const detailsAfterPhysicalObservation = await api('/api/factura-detalles', {}, ownerAToken);
    const physicalDetail = detailsAfterPhysicalObservation.body.find((row: JsonObject) => Number(row.factura_id) === Number(physicalInvoice.id));
    assert.equal(physicalDetail.descripcion_linea, 'Entregar en color negro, tamaño mediano');

    const belowCost = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente servicios', telefono: '8095557878', fecha: '2026-08-12',
        items: [{ producto_id: service.body.id, cantidad: 1, precio_unitario_historico: 119 }],
      }),
    }, ownerAToken);
    assert.equal(belowCost.response.status, 200, JSON.stringify(belowCost.body));
    const quotesAfterFreePrice = await api('/api/cotizaciones', {}, ownerAToken);
    const freePriceQuote = quotesAfterFreePrice.body.find((row: JsonObject) => row.numero_cotizacion === belowCost.body.numero);
    assert.equal(Number(freePriceQuote.total), 119);

    const editFreePriceWithItbis = await api(`/api/cotizaciones/${freePriceQuote.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        clienteId: freePriceQuote.cliente_id, fecha: '2026-08-12', aplicaItbis: true,
        items: [{ producto_id: service.body.id, cantidad: 1, precio_unitario_historico: 75 }],
      }),
    }, ownerAToken);
    assert.equal(editFreePriceWithItbis.response.status, 204, JSON.stringify(editFreePriceWithItbis.body));
    const quotesAfterTax = await api('/api/cotizaciones', {}, ownerAToken);
    const taxedQuote = quotesAfterTax.body.find((row: JsonObject) => Number(row.id) === Number(freePriceQuote.id));
    assert.equal(taxedQuote.aplica_itbis, true);
    assert.equal(Number(taxedQuote.subtotal), 75);
    assert.equal(Number(taxedQuote.itbis), 13.5);
    assert.equal(Number(taxedQuote.total), 88.5);

    await api(`/api/cotizaciones/${taxedQuote.id}/estado`, {
      method: 'PUT', body: JSON.stringify({ estado: 'Aprobada' }),
    }, ownerAToken);
    const taxedInvoiceResult = await api(`/api/facturas/desde-cotizacion/${taxedQuote.id}`, { method: 'POST' }, ownerAToken);
    assert.equal(taxedInvoiceResult.response.status, 200, JSON.stringify(taxedInvoiceResult.body));
    const invoicesAfterTaxedQuote = await api('/api/facturas', {}, ownerAToken);
    const inheritedTaxInvoice = invoicesAfterTaxedQuote.body.find((row: JsonObject) => row.numero_factura === taxedInvoiceResult.body.numero);
    assert.equal(inheritedTaxInvoice.aplica_itbis, true);
    assert.equal(Number(inheritedTaxInvoice.itbis), 13.5);
    assert.equal(Number(inheritedTaxInvoice.total), 88.5);

    const taxedDirectInvoiceResult = await api('/api/facturas/pos', {
      method: 'POST', body: JSON.stringify({
        nombre: 'Cliente servicio directo', telefono: '8095557879', fecha: '2026-08-12', aplicaItbis: true,
        items: [{ producto_id: service.body.id, cantidad: 1, precio_unitario_historico: 80 }],
      }),
    }, ownerAToken);
    assert.equal(taxedDirectInvoiceResult.response.status, 200, JSON.stringify(taxedDirectInvoiceResult.body));
    const invoicesAfterDirectTax = await api('/api/facturas', {}, ownerAToken);
    const taxedDirectInvoice = invoicesAfterDirectTax.body.find((row: JsonObject) => row.numero_factura === taxedDirectInvoiceResult.body.numero);
    assert.equal(Number(taxedDirectInvoice.subtotal), 80);
    assert.equal(Number(taxedDirectInvoice.itbis), 14.4);
    assert.equal(Number(taxedDirectInvoice.total), 94.4);

    const quote = await api('/api/cotizaciones/admin', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente servicios', telefono: '8095557878', fecha: '2026-08-12',
        fechaVencimiento: '2026-08-30', condicionesPago: 'Anticipo y saldo contra entrega',
        items: [{ producto_id: service.body.id, cantidad: 1, precio_unitario_historico: 350 }],
      }),
    }, ownerAToken);
    assert.equal(quote.response.status, 200, JSON.stringify(quote.body));
    const quotes = await api('/api/cotizaciones', {}, ownerAToken);
    const savedQuote = quotes.body.find((row: JsonObject) => row.numero_cotizacion === quote.body.numero);
    assert.equal(Number(savedQuote.total), 350);
    assert.equal(savedQuote.condiciones_pago, 'Anticipo y saldo contra entrega');

    const details = await api('/api/cotizacion-detalles', {}, ownerAToken);
    const serviceDetail = details.body.find((row: JsonObject) => Number(row.cotizacion_id) === Number(savedQuote.id));
    assert.equal(Number(serviceDetail.cantidad), 1);
    assert.equal(Number(serviceDetail.costo_unitario_historico), 120);

    const missingReference = await api('/api/anticipos', {
      method: 'POST', body: JSON.stringify({ cotizacionId: savedQuote.id, fecha: '2026-08-12', monto: 100, metodoPago: 'Transferencia' }),
    }, ownerAToken);
    assert.equal(missingReference.response.status, 400, JSON.stringify(missingReference.body));

    const rejectedQuote = await api('/api/cotizaciones/admin', {
      method: 'POST', body: JSON.stringify({
        nombre: 'Cliente anticipo rechazado', telefono: '8095557001', fecha: '2026-08-12',
        items: [{ producto_id: service.body.id, cantidad: 1, precio_unitario_historico: 200 }],
      }),
    }, ownerAToken);
    const quotesForRejected = await api('/api/cotizaciones', {}, ownerAToken);
    const savedRejectedQuote = quotesForRejected.body.find((row: JsonObject) => row.numero_cotizacion === rejectedQuote.body.numero);
    await api(`/api/cotizaciones/${savedRejectedQuote.id}/estado`, { method: 'PUT', body: JSON.stringify({ estado: 'Rechazada' }) }, ownerAToken);
    const advanceOnRejected = await api('/api/anticipos', {
      method: 'POST', body: JSON.stringify({ cotizacionId: savedRejectedQuote.id, fecha: '2026-08-12', monto: 10, metodoPago: 'Efectivo' }),
    }, ownerAToken);
    assert.equal(advanceOnRejected.response.status, 400, JSON.stringify(advanceOnRejected.body));

    const advance = await api('/api/anticipos', {
      method: 'POST', body: JSON.stringify({ cotizacionId: savedQuote.id, fecha: '2026-08-12', monto: 100, metodoPago: 'Transferencia', referencia: 'TRX-100' }),
    }, ownerAToken);
    assert.equal(advance.response.status, 201, JSON.stringify(advance.body));
    assert.match(advance.body.numero_recibo, /^ANT-\d{4}-\d{4}$/);

    const excessiveAdvance = await api('/api/anticipos', {
      method: 'POST', body: JSON.stringify({ cotizacionId: savedQuote.id, fecha: '2026-08-12', monto: 251, metodoPago: 'Efectivo' }),
    }, ownerAToken);
    assert.equal(excessiveAdvance.response.status, 400, JSON.stringify(excessiveAdvance.body));
    const rejectWithAdvance = await api(`/api/cotizaciones/${savedQuote.id}/estado`, { method: 'PUT', body: JSON.stringify({ estado: 'Rechazada' }) }, ownerAToken);
    assert.equal(rejectWithAdvance.response.status, 400, JSON.stringify(rejectWithAdvance.body));

    const approve = await api(`/api/cotizaciones/${savedQuote.id}/estado`, { method: 'PUT', body: JSON.stringify({ estado: 'Aprobada' }) }, ownerAToken);
    assert.equal(approve.response.status, 204, JSON.stringify(approve.body));
    const invoice = await api(`/api/facturas/desde-cotizacion/${savedQuote.id}`, { method: 'POST' }, ownerAToken);
    assert.equal(invoice.response.status, 200, JSON.stringify(invoice.body));
    const invoices = await api('/api/facturas', {}, ownerAToken);
    const savedInvoice = invoices.body.find((row: JsonObject) => row.numero_factura === invoice.body.numero);
    assert.equal(Number(savedInvoice.pagado), 100);
    assert.equal(Number(savedInvoice.saldo_pendiente), 250);
    assert.ok(savedInvoice.fecha_vencimiento >= savedInvoice.fecha);
    const invoiceDetails = await api('/api/factura-detalles', {}, ownerAToken);
    assert.equal(Number(invoiceDetails.body.find((row: JsonObject) => Number(row.factura_id) === Number(savedInvoice.id)).costo_unitario_historico), 120);

    const advances = await api('/api/anticipos', {}, ownerAToken);
    const savedAdvance = advances.body.find((row: JsonObject) => Number(row.id) === Number(advance.body.id));
    assert.equal(Number(savedAdvance.monto_aplicado), 100);
    assert.equal(Number(savedAdvance.monto_disponible), 0);
    assert.equal(Number(savedAdvance.aplicaciones[0].factura_id), Number(savedInvoice.id));

    const advanceAfterInvoice = await api('/api/anticipos', {
      method: 'POST', body: JSON.stringify({ cotizacionId: savedQuote.id, fecha: '2026-08-12', monto: 10, metodoPago: 'Efectivo' }),
    }, ownerAToken);
    assert.equal(advanceAfterInvoice.response.status, 400, JSON.stringify(advanceAfterInvoice.body));

    const futurePayment = await api(`/api/facturas/${savedInvoice.id}/pagos`, {
      method: 'POST', body: JSON.stringify({ monto: 50, metodoPago: 'Efectivo', fecha: '2999-01-01' }),
    }, ownerAToken);
    assert.equal(futurePayment.response.status, 400, JSON.stringify(futurePayment.body));
    const paymentBeforeInvoice = await api(`/api/facturas/${savedInvoice.id}/pagos`, {
      method: 'POST', body: JSON.stringify({ monto: 50, metodoPago: 'Efectivo', fecha: '2026-08-11' }),
    }, ownerAToken);
    assert.equal(paymentBeforeInvoice.response.status, 400, JSON.stringify(paymentBeforeInvoice.body));
    assert.match(paymentBeforeInvoice.body.error.message, /anterior a la factura/i);
    const paymentWithoutReference = await api(`/api/facturas/${savedInvoice.id}/pagos`, {
      method: 'POST', body: JSON.stringify({ monto: 50, metodoPago: 'Tarjeta', fecha: savedInvoice.fecha }),
    }, ownerAToken);
    assert.equal(paymentWithoutReference.response.status, 400, JSON.stringify(paymentWithoutReference.body));
    const payment = await api(`/api/facturas/${savedInvoice.id}/pagos`, {
      method: 'POST', body: JSON.stringify({ monto: 50, metodoPago: 'Tarjeta', fecha: savedInvoice.fecha, referencia: 'CARD-50' }),
    }, ownerAToken);
    assert.equal(payment.response.status, 201, JSON.stringify(payment.body));
    const paymentRows = await api('/api/factura-pagos', {}, ownerAToken);
    const savedPayment = paymentRows.body.find((row: JsonObject) => Number(row.id) === Number(payment.body.id));
    assert.match(savedPayment.numero_recibo, /^REC-\d{4}-\d{4}$/);
    assert.equal(savedPayment.referencia, 'CARD-50');

    const annulPayment = await api(`/api/facturas/pagos/${payment.body.id}/anular`, {
      method: 'PUT', body: JSON.stringify({ motivo: 'Referencia registrada por error' }),
    }, ownerAToken);
    assert.equal(annulPayment.response.status, 204, JSON.stringify(annulPayment.body));
    const afterAnnul = await api('/api/facturas', {}, ownerAToken);
    const invoiceAfterAnnul = afterAnnul.body.find((row: JsonObject) => Number(row.id) === Number(savedInvoice.id));
    assert.equal(Number(invoiceAfterAnnul.pagado), 100);
    assert.equal(Number(invoiceAfterAnnul.saldo_pendiente), 250);

    const appointment = await api('/api/citas', {
      method: 'POST', body: JSON.stringify({ titulo: 'Cita con anticipo', cliente_id: savedQuote.cliente_id, producto_id: service.body.id, fecha: '2026-08-13', hora_inicio: '13:00', hora_fin: '14:00', responsable: 'Consultor', estado: 'Pendiente', recordatorio_minutos: 30 }),
    }, ownerAToken);
    assert.equal(appointment.response.status, 201, JSON.stringify(appointment.body));
    const appointmentAdvance = await api('/api/anticipos', {
      method: 'POST', body: JSON.stringify({ citaId: appointment.body.id, fecha: '2026-08-13', monto: 30, metodoPago: 'Efectivo' }),
    }, ownerAToken);
    assert.equal(appointmentAdvance.response.status, 201, JSON.stringify(appointmentAdvance.body));
    const directInvoice = await api('/api/facturas/pos', {
      method: 'POST', body: JSON.stringify({ clienteId: savedQuote.cliente_id, nombre: 'Cliente servicios', telefono: '8095557878', fecha: '2026-08-13', items: [{ producto_id: service.body.id, cantidad: 1, precio_unitario_historico: 150 }] }),
    }, ownerAToken);
    assert.equal(directInvoice.response.status, 200, JSON.stringify(directInvoice.body));
    const invoicesBeforeApply = await api('/api/facturas', {}, ownerAToken);
    const savedDirectInvoice = invoicesBeforeApply.body.find((row: JsonObject) => row.numero_factura === directInvoice.body.numero);
    const manualApply = await api(`/api/anticipos/${appointmentAdvance.body.id}/aplicar`, {
      method: 'POST', body: JSON.stringify({ facturaId: savedDirectInvoice.id }),
    }, ownerAToken);
    assert.equal(manualApply.response.status, 201, JSON.stringify(manualApply.body));
    const invoicesAfterApply = await api('/api/facturas', {}, ownerAToken);
    assert.equal(Number(invoicesAfterApply.body.find((row: JsonObject) => Number(row.id) === Number(savedDirectInvoice.id)).saldo_pendiente), 120);

    const financialReport = await api('/api/reportes/periodo?desde=2026-08-12&hasta=2026-08-13', {}, ownerAToken);
    assert.equal(financialReport.response.status, 200, JSON.stringify(financialReport.body));
    assert.ok(Number(financialReport.body.resumen.costo_ventas) >= 120);
    assert.ok(Number(financialReport.body.resumen.cobros_facturas) >= 0);
    assert.ok(Number(financialReport.body.resumen.anticipos_recibidos) >= 130);
    assert.ok(Number(financialReport.body.resumen.anticipos_aplicados) >= 130);
    assert.equal(Number(financialReport.body.resumen.anticipos_disponibles), 0);
    assert.ok(financialReport.body.cobros_por_metodo.some((row: JsonObject) => row.metodo === 'Transferencia' && Number(row.monto) >= 100));
    assert.ok(Number(financialReport.body.actividad.anticipos) >= 2);
    const advanceExcel = await descargarExcel('/api/reportes/periodo/exportacion?desde=2026-08-12&hasta=2026-08-13', ownerAToken);
    assert.equal(advanceExcel.response.status, 200);
    assert.match(advanceExcel.libro, /sheet name="Anticipos"/);
    assert.match(advanceExcel.libro, /sheet name="Cobros Por Metodo"/);

    const movements = await Promise.all([
      api('/api/entradas', {}, ownerAToken), api('/api/salidas', {}, ownerAToken),
    ]);
    assert.ok(movements.every(result => result.body.every((row: JsonObject) => Number(row.producto_id) !== Number(service.body.id))));

    const paymentForInvoiceAnnul = await api(`/api/facturas/${savedInvoice.id}/pagos`, {
      method: 'POST', body: JSON.stringify({ monto: 25, metodoPago: 'Efectivo', fecha: savedInvoice.fecha }),
    }, ownerAToken);
    assert.equal(paymentForInvoiceAnnul.response.status, 201, JSON.stringify(paymentForInvoiceAnnul.body));
    const annulInvoiceWithAdvance = await api(`/api/facturas/${savedInvoice.id}/anular`, {
      method: 'PUT', body: JSON.stringify({ motivo: 'Documento emitido con información incorrecta' }),
    }, ownerAToken);
    assert.equal(annulInvoiceWithAdvance.response.status, 204, JSON.stringify(annulInvoiceWithAdvance.body));
    const paymentsAfterInvoiceAnnul = await api('/api/factura-pagos', {}, ownerAToken);
    const auditedPayment = paymentsAfterInvoiceAnnul.body.find((row: JsonObject) => Number(row.id) === Number(paymentForInvoiceAnnul.body.id));
    assert.equal(auditedPayment.estado, 'Anulado');
    assert.match(auditedPayment.motivo_anulacion, /factura anulada/i);
    assert.ok(auditedPayment.anulado_por);
    assert.ok(auditedPayment.anulado_en);
    const advancesAfterInvoiceAnnul = await api('/api/anticipos', {}, ownerAToken);
    assert.equal(Number(advancesAfterInvoiceAnnul.body.find((row: JsonObject) => Number(row.id) === Number(advance.body.id)).monto_disponible), 100);
  });

  test('crea un único servicio general con precio cero para cada empresa', async () => {
    const servicios = await withSchemaClient(async (client) => (
      await client.query(
        `select e.slug,p.nombre,p.tipo,p.precio_venta,p.costo_estimado,p.estado,p.es_servicio_general
           from productos p
           join empresas e on e.id=p.empresa_id
          where p.es_servicio_general
            and e.slug in ('empresa-a','empresa-b')
          order by e.slug`
      )
    ).rows);
    assert.equal(servicios.length, 2);
    assert.deepEqual(servicios.map((row: JsonObject) => row.slug), ['empresa-a', 'empresa-b']);
    assert.ok(servicios.every((row: JsonObject) => row.nombre === 'Servicio general'));
    assert.ok(servicios.every((row: JsonObject) => row.tipo === 'Servicio'));
    assert.ok(servicios.every((row: JsonObject) => Number(row.precio_venta) === 0));
    assert.ok(servicios.every((row: JsonObject) => Number(row.costo_estimado) === 0));
    assert.ok(servicios.every((row: JsonObject) => row.estado === 'Activo'));

    const productosIniciales = await api('/api/productos', {}, ownerAToken);
    const generalInicial = productosIniciales.body.find((row: JsonObject) => row.es_servicio_general);
    assert.ok(generalInicial);

    const sinPermiso = await api('/api/productos/servicio-general', { method: 'POST' }, employeeBToken);
    assert.equal(sinPermiso.response.status, 400, JSON.stringify(sinPermiso.body));
    assert.match(sinPermiso.body.error.message, /permiso/i);

    const productosPublicos = await api(`/api/productos/publicos/${empresaAId}`);
    assert.equal(productosPublicos.response.status, 200, JSON.stringify(productosPublicos.body));
    assert.equal(productosPublicos.body.some((row: JsonObject) => Number(row.id) === Number(generalInicial.id)), false);

    const desactivar = await api(`/api/productos/${generalInicial.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nombre: generalInicial.nombre,
        categoria: generalInicial.categoria,
        precio_venta: generalInicial.precio_venta,
        costo_estimado: generalInicial.costo_estimado,
        stock_minimo: 0,
        estado: 'Inactivo',
        imagen_url: generalInicial.imagen_url ?? null,
        descripcion: generalInicial.descripcion ?? null,
      }),
    }, ownerAToken);
    assert.equal(desactivar.response.status, 204, JSON.stringify(desactivar.body));

    const restaurar = await api('/api/productos/servicio-general', { method: 'POST' }, ownerAToken);
    assert.equal(restaurar.response.status, 201, JSON.stringify(restaurar.body));
    assert.equal(Number(restaurar.body.id), Number(generalInicial.id));
    assert.equal(restaurar.body.estado, 'Activo');

    const simultaneas = await Promise.all([
      api('/api/productos/servicio-general', { method: 'POST' }, ownerAToken),
      api('/api/productos/servicio-general', { method: 'POST' }, ownerAToken),
    ]);
    assert.ok(simultaneas.every(({ response }) => response.status === 201));
    assert.equal(Number(simultaneas[0].body.id), Number(simultaneas[1].body.id));

    const eliminar = await api(`/api/productos/${generalInicial.id}`, { method: 'DELETE' }, ownerAToken);
    assert.equal(eliminar.response.status, 200, JSON.stringify(eliminar.body));
    assert.equal(eliminar.body.ok, true);

    const agregarNuevamente = await api('/api/productos/servicio-general', { method: 'POST' }, ownerAToken);
    assert.equal(agregarNuevamente.response.status, 201, JSON.stringify(agregarNuevamente.body));
    assert.notEqual(Number(agregarNuevamente.body.id), Number(generalInicial.id));

    const productosFinales = await api('/api/productos', {}, ownerAToken);
    const generalesFinales = productosFinales.body.filter((row: JsonObject) => row.es_servicio_general);
    assert.equal(generalesFinales.length, 1);
    assert.equal(generalesFinales[0].estado, 'Activo');

    const cotizacionCero = await api('/api/cotizaciones/admin', {
      method: 'POST', body: JSON.stringify({
        nombre: 'Precio por acordar', telefono: '8095559090', fecha: '2026-08-13',
        items: [{ producto_id: generalesFinales[0].id, cantidad: 1, precio_unitario_historico: 0, descripcion_linea: 'Servicio pendiente de tasación' }],
      }),
    }, ownerAToken);
    assert.equal(cotizacionCero.response.status, 200, JSON.stringify(cotizacionCero.body));
    const cotizacionesCero = await api('/api/cotizaciones', {}, ownerAToken);
    const guardadaCero = cotizacionesCero.body.find((row: JsonObject) => row.numero_cotizacion === cotizacionCero.body.numero);
    assert.equal(Number(guardadaCero.total), 0);
    const aprobarCero = await api(`/api/cotizaciones/${guardadaCero.id}/estado`, {
      method: 'PUT', body: JSON.stringify({ estado: 'Aprobada' }),
    }, ownerAToken);
    assert.equal(aprobarCero.response.status, 204, JSON.stringify(aprobarCero.body));
    const facturasAntesCero = await api('/api/facturas', {}, ownerAToken);
    const facturarCero = await api(`/api/facturas/desde-cotizacion/${guardadaCero.id}`, { method: 'POST' }, ownerAToken);
    assert.equal(facturarCero.response.status, 400, JSON.stringify(facturarCero.body));
    assert.match(facturarCero.body.error.message, /total|cero/i);
    const facturasDespuesCero = await api('/api/facturas', {}, ownerAToken);
    assert.equal(facturasDespuesCero.body.length, facturasAntesCero.body.length);
  });
});

describe('reportes de solo lectura', () => {
  test('los reportes financieros y sus datos respetan los permisos granulares', async () => {
    // Primero: sólo reportes.ver. Debe rechazar los 4 endpoints financieros
    // (regresión de la fuga detectada en QA E2E del 03/09/2026 — el export
    // Excel entregaba ventas/ganancia/balance a un rol sin facturas.ver).
    const soloReportes = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ rol: 'empleado', permisos: ['reportes.ver'], estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(soloReportes.response.status, 204, JSON.stringify(soloReportes.body));

    for (const ruta of [
      '/api/reportes/mensual?mes=2026-08',
      '/api/reportes/mensual/exportacion?mes=2026-08',
      '/api/reportes/periodo?desde=2026-08-10&hasta=2026-08-10',
      '/api/reportes/periodo/exportacion?desde=2026-08-10&hasta=2026-08-10',
    ]) {
      const denegado = await api(ruta, {}, employeeBToken);
      assert.equal(denegado.response.status, 403, `${ruta} debía responder 403 sin facturas.ver, respondió ${denegado.response.status}`);
    }

    // facturas.ver habilita los reportes financieros, pero datos_reportes()
    // mantiene ocultas las secciones cuyos permisos de lectura no se otorgaron.
    const permissions = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ rol: 'empleado', permisos: ['reportes.ver', 'facturas.ver'], estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(permissions.response.status, 204, JSON.stringify(permissions.body));

    const directProducts = await api('/api/productos', {}, employeeBToken);
    assert.equal(directProducts.response.status, 200, JSON.stringify(directProducts.body));
    assert.equal(directProducts.body.length, 0);

    const restrictedReport = await api('/api/reportes/datos', {}, employeeBToken);
    assert.equal(restrictedReport.response.status, 200, JSON.stringify(restrictedReport.body));
    assert.deepEqual(restrictedReport.body.productos, []);
    assert.deepEqual(restrictedReport.body.entradas, []);

    const readPermissions = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({
        rol: 'empleado',
        permisos: ['reportes.ver', 'facturas.ver', 'productos.ver', 'entradas.ver'],
        estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(readPermissions.response.status, 204, JSON.stringify(readPermissions.body));

    const report = await api('/api/reportes/datos', {}, employeeBToken);
    assert.equal(report.response.status, 200, JSON.stringify(report.body));
    assert.ok(report.body.productos.length > 0);
    assert.ok(report.body.entradas.length > 0);

    const productoReporte = report.body.productos.find((row: JsonObject) => row.nombre === 'Producto ciclo documental');
    const salidaReporte = await api('/api/salidas', {
      method: 'POST',
      body: JSON.stringify({ fecha: '2026-08-10', producto_id: productoReporte.id, cantidad: 1, motivo: 'Venta', observaciones: 'Venta de prueba para reporte mensual' }),
    }, ownerAToken);
    assert.equal(salidaReporte.response.status, 201, JSON.stringify(salidaReporte.body));

    const gasto = await api('/api/gastos', {
      method: 'POST',
      body: JSON.stringify({ fecha: '2026-08-10', categoria: 'Alquiler', concepto: 'Alquiler mensual de prueba', monto: 75, metodoPago: 'Transferencia' }),
    }, ownerAToken);
    assert.equal(gasto.response.status, 201, JSON.stringify(gasto.body));

    const gastoProhibido = await api('/api/gastos', {
      method: 'POST',
      body: JSON.stringify({ fecha: '2026-08-10', categoria: 'Otros', concepto: 'No autorizado', monto: 10, metodoPago: 'Efectivo' }),
    }, employeeBToken);
    assert.equal(gastoProhibido.response.ok, false);

    const mensual = await api('/api/reportes/mensual?mes=2026-08', {}, employeeBToken);
    assert.equal(mensual.response.status, 200, JSON.stringify(mensual.body));
    assert.equal(mensual.body.periodo, '2026-08');
    assert.ok(Number(mensual.body.resumen.ventas) > 0);
    assert.ok(Number(mensual.body.resumen.compras) > 0);
    assert.ok(Number(mensual.body.resumen.costo_ventas) > 0);
    assert.equal(Number(mensual.body.resumen.gastos), 75);
    assert.ok(Math.abs(Number(mensual.body.resumen.utilidad_bruta) - (Number(mensual.body.resumen.ventas) - Number(mensual.body.resumen.costo_ventas))) < 0.005);
    assert.ok(Math.abs(Number(mensual.body.resumen.utilidad_neta) - (Number(mensual.body.resumen.utilidad_bruta) - 75)) < 0.005);
    assert.ok(Math.abs(Number(mensual.body.resumen.flujo_caja) - (Number(mensual.body.resumen.cobros) - Number(mensual.body.resumen.compras) - 75)) < 0.005);
    assert.ok(mensual.body.dias.find((dia: JsonObject) => dia.fecha === '2026-08-10'));

    const excelMensual = await descargarExcel('/api/reportes/mensual/exportacion?mes=2026-08', employeeBToken);
    assert.equal(excelMensual.response.status, 200);
    assert.match(excelMensual.response.headers.get('content-disposition') ?? '', /pymex-resumen-2026-08\.xlsx/);
    assert.match(excelMensual.libro, /sheet name="Resumen Ejecutivo"/);
    assert.match(excelMensual.libro, /sheet name="Resumen Diario"/);
    assert.match(excelMensual.libro, /sheet name="Cobros"/);
    assert.match(excelMensual.libro, /sheet name="Gastos"/);

    const anulado = await api(`/api/gastos/${gasto.body.id}/anular`, { method: 'PUT' }, ownerAToken);
    assert.equal(anulado.response.status, 204, JSON.stringify(anulado.body));
    const despuesDeAnular = await api('/api/reportes/mensual?mes=2026-08', {}, employeeBToken);
    assert.equal(Number(despuesDeAnular.body.resumen.gastos), 0);
    assert.equal(despuesDeAnular.body.gastos_detalle.find((fila: JsonObject) => Number(fila.id) === Number(gasto.body.id)).estado, 'Anulado');

    const periodo = await api('/api/reportes/periodo?desde=2026-08-10&hasta=2026-08-10', {}, employeeBToken);
    assert.equal(periodo.response.status, 200, JSON.stringify(periodo.body));
    assert.equal(periodo.body.desde, '2026-08-10');
    assert.equal(periodo.body.hasta, '2026-08-10');
    assert.equal(periodo.body.dias.length, 1);
    assert.ok(Number(periodo.body.actividad.cotizaciones) > 0);

    const excelPeriodo = await descargarExcel('/api/reportes/periodo/exportacion?desde=2026-08-10&hasta=2026-08-10', employeeBToken);
    assert.equal(excelPeriodo.response.status, 200);
    assert.match(excelPeriodo.response.headers.get('content-disposition') ?? '', /pymex-reporte-2026-08-10-a-2026-08-10\.xlsx/);
    assert.match(excelPeriodo.libro, /sheet name="Resumen Ejecutivo"/);
    assert.match(excelPeriodo.libro, /sheet name="Guia De Lectura"/);
    assert.match(excelPeriodo.libro, /sheet name="Entradas Inventario"/);
    assert.match(excelPeriodo.libro, /sheet name="Cotizaciones"/);
    assert.match(excelPeriodo.libro, /sheet name="Citas"/);
    assert.match(excelPeriodo.libro, /sheet name="Transferencias"/);

    const periodoExcesivo = await api('/api/reportes/periodo?desde=2025-01-01&hasta=2026-08-10', {}, employeeBToken);
    assert.equal(periodoExcesivo.response.status, 400, JSON.stringify(periodoExcesivo.body));

    const periodoInvalido = await api('/api/reportes/mensual?mes=agosto', {}, employeeBToken);
    assert.equal(periodoInvalido.response.status, 400, JSON.stringify(periodoInvalido.body));

    const forbiddenWrite = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({ tipo: 'Producto', nombre: 'No autorizado', precio_venta: 1, stock_minimo: 0, estado: 'Activo' }),
    }, employeeBToken);
    assert.equal(forbiddenWrite.response.ok, false);
  });

  test('separa los eventos por el día de Santo Domingo y respeta el orden intradía del inventario', async () => {
    const productoConHora = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Producto límite horario', precio_venta: 20,
        stock_minimo: 0, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(productoConHora.response.status, 201, JSON.stringify(productoConHora.body));

    const clienteConHora = await api('/api/clientes', {
      method: 'POST',
      body: JSON.stringify({ nombres: 'Cliente', apellidos: 'Límite horario', telefono: '8095559911' }),
    }, ownerAToken);
    assert.equal(clienteConHora.response.status, 201, JSON.stringify(clienteConHora.body));

    const idsTemporales = await withSchemaClient(async (client) => {
      const transferencia = await client.query(
        'select id from solicitudes_transferencia where empresa_id=$1 order by id limit 1',
        [empresaAId]
      );
      assert.ok(transferencia.rows[0]?.id, 'La prueba requiere la transferencia creada anteriormente.');
      await client.query(
        `with producto_actualizado as (
           update productos set creado_en='2026-07-01T12:00:00Z' where id=$1 returning id
         ), cliente_actualizado as (
           update clientes set creado_en='2026-07-01T12:00:00Z' where id=$2 returning id
         )
         update solicitudes_transferencia set creado_en='2026-07-01T12:00:00Z' where id=$3`,
        [productoConHora.body.id, clienteConHora.body.id, transferencia.rows[0].id]
      );
      return { transferenciaId: transferencia.rows[0].id };
    });

    const diaLocalAntes = await api('/api/reportes/periodo?desde=2026-08-10&hasta=2026-08-10', {}, ownerAToken);
    const diaUtcAntes = await api('/api/reportes/periodo?desde=2026-08-11&hasta=2026-08-11', {}, ownerAToken);
    assert.equal(diaLocalAntes.response.status, 200, JSON.stringify(diaLocalAntes.body));
    assert.equal(diaUtcAntes.response.status, 200, JSON.stringify(diaUtcAntes.body));

    await withSchemaClient(async (client) => {
      // 02:30 UTC del día 11 todavía son las 22:30 del día 10 en Santo Domingo.
      await client.query(
        `with producto_actualizado as (
           update productos set creado_en='2026-08-11T02:30:00Z' where id=$1 returning id
         ), cliente_actualizado as (
           update clientes set creado_en='2026-08-11T02:30:00Z' where id=$2 returning id
         )
         update solicitudes_transferencia set creado_en='2026-08-11T02:30:00Z' where id=$3`,
        [productoConHora.body.id, clienteConHora.body.id, idsTemporales.transferenciaId]
      );
    });

    const diaLocalDespues = await api('/api/reportes/periodo?desde=2026-08-10&hasta=2026-08-10', {}, ownerAToken);
    const diaUtcDespues = await api('/api/reportes/periodo?desde=2026-08-11&hasta=2026-08-11', {}, ownerAToken);
    assert.equal(Number(diaLocalDespues.body.actividad.productos_nuevos), Number(diaLocalAntes.body.actividad.productos_nuevos) + 1);
    assert.equal(Number(diaLocalDespues.body.actividad.clientes_nuevos), Number(diaLocalAntes.body.actividad.clientes_nuevos) + 1);
    assert.equal(Number(diaLocalDespues.body.actividad.transferencias), Number(diaLocalAntes.body.actividad.transferencias) + 1);
    assert.equal(Number(diaUtcDespues.body.actividad.productos_nuevos), Number(diaUtcAntes.body.actividad.productos_nuevos));
    assert.equal(Number(diaUtcDespues.body.actividad.clientes_nuevos), Number(diaUtcAntes.body.actividad.clientes_nuevos));
    assert.equal(Number(diaUtcDespues.body.actividad.transferencias), Number(diaUtcAntes.body.actividad.transferencias));

    const costoAntes = await api('/api/reportes/periodo?desde=2026-08-12&hasta=2026-08-12', {}, ownerAToken);
    const productoCosto = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        tipo: 'Producto', nombre: 'Producto orden intradía', precio_venta: 120,
        stock_minimo: 0, estado: 'Activo',
      }),
    }, ownerAToken);
    assert.equal(productoCosto.response.status, 201, JSON.stringify(productoCosto.body));

    const entradaAnterior = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({ fecha: '2026-08-12', producto_id: productoCosto.body.id, cantidad: 10, precio_compra_historico: 10 }),
    }, ownerAToken);
    const salida = await api('/api/salidas', {
      method: 'POST',
      body: JSON.stringify({ fecha: '2026-08-12', producto_id: productoCosto.body.id, cantidad: 1, motivo: 'Venta' }),
    }, ownerAToken);
    const entradaPosterior = await api('/api/entradas', {
      method: 'POST',
      body: JSON.stringify({ fecha: '2026-08-12', producto_id: productoCosto.body.id, cantidad: 10, precio_compra_historico: 100 }),
    }, ownerAToken);
    assert.equal(entradaAnterior.response.status, 201, JSON.stringify(entradaAnterior.body));
    assert.equal(salida.response.status, 201, JSON.stringify(salida.body));
    assert.equal(entradaPosterior.response.status, 201, JSON.stringify(entradaPosterior.body));

    await withSchemaClient(async (client) => {
      await client.query(
        `with entrada_anterior_actualizada as (
           update entradas set creado_en='2026-08-12T13:00:00Z' where id=$1 returning id
         ), salida_actualizada as (
           update salidas set creado_en='2026-08-12T14:00:00Z' where id=$2 returning id
         )
         update entradas set creado_en='2026-08-12T15:00:00Z' where id=$3`,
        [entradaAnterior.body.entrada.id, salida.body.salida.id, entradaPosterior.body.entrada.id]
      );
    });

    const costoDespues = await api('/api/reportes/periodo?desde=2026-08-12&hasta=2026-08-12', {}, ownerAToken);
    assert.equal(
      Number(costoDespues.body.resumen.costo_ventas) - Number(costoAntes.body.resumen.costo_ventas),
      10,
      'La entrada posterior a la venta no debe cambiar retroactivamente su costo.'
    );
  });
});

describe('cierres diarios de caja', () => {
  test('concilia efectivo, delega operaciones y conserva el saldo para la apertura siguiente', async () => {
    const permisosCaja = ['caja.ver', 'caja.abrir', 'caja.cerrar', 'caja.aportes', 'caja.retiros'];
    const permissions = await api(`/api/miembros/${employeeBMembershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ rol: 'empleado', permisos: permisosCaja, estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(permissions.response.status, 204, JSON.stringify(permissions.body));

    const hoyDominicano = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Santo_Domingo', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
    const aperturaEmpleado = await api('/api/caja/apertura', {
      method: 'POST',
      body: JSON.stringify({ fecha: hoyDominicano, saldoInicial: 0 }),
    }, employeeBToken);
    assert.equal(aperturaEmpleado.response.status, 201, JSON.stringify(aperturaEmpleado.body));
    const cierreEmpleado = await api(`/api/caja/${aperturaEmpleado.body.id}/cierre`, {
      method: 'POST', body: JSON.stringify({ efectivoContado: 0 }),
    }, employeeBToken);
    assert.equal(cierreEmpleado.response.status, 200, JSON.stringify(cierreEmpleado.body));

    const apertura = await api('/api/caja/apertura', {
      method: 'POST',
      body: JSON.stringify({ fecha: '2026-08-20', saldoInicial: 100, observaciones: 'Fondo inicial de prueba' }),
    }, ownerAToken);
    assert.equal(apertura.response.status, 201, JSON.stringify(apertura.body));
    assert.equal(Number(apertura.body.saldo_inicial_esperado), 0);
    assert.equal(Number(apertura.body.diferencia_apertura), 100);

    const duplicada = await api('/api/caja/apertura', {
      method: 'POST', body: JSON.stringify({ fecha: '2026-08-20', saldoInicial: 100 }),
    }, ownerAToken);
    assert.equal(duplicada.response.status, 409, JSON.stringify(duplicada.body));

    const servicio = await api('/api/productos', {
      method: 'POST',
      body: JSON.stringify({ tipo: 'Servicio', nombre: 'Servicio cobrado en caja', precio_venta: 200, stock_minimo: 0, estado: 'Activo' }),
    }, ownerAToken);
    assert.equal(servicio.response.status, 201, JSON.stringify(servicio.body));
    const factura = await api('/api/facturas/pos', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Cliente caja', telefono: '8095559922', fecha: '2026-08-20',
        items: [{ producto_id: servicio.body.id, cantidad: 1, precio_unitario_historico: 200 }],
      }),
    }, ownerAToken);
    assert.equal(factura.response.status, 200, JSON.stringify(factura.body));
    const facturas = await api('/api/facturas', {}, ownerAToken);
    const facturaCaja = facturas.body.find((row: JsonObject) => row.numero_factura === factura.body.numero);
    assert.ok(facturaCaja?.id);
    const pago = await api(`/api/facturas/${facturaCaja.id}/pagos`, {
      method: 'POST', body: JSON.stringify({ monto: 200, metodoPago: 'Efectivo', fecha: '2026-08-20' }),
    }, ownerAToken);
    assert.equal(pago.response.status, 201, JSON.stringify(pago.body));
    const gasto = await api('/api/gastos', {
      method: 'POST', body: JSON.stringify({ fecha: '2026-08-20', categoria: 'Otros', concepto: 'Compra menor de caja', monto: 30, metodoPago: 'Efectivo' }),
    }, ownerAToken);
    assert.equal(gasto.response.status, 201, JSON.stringify(gasto.body));

    const aporte = await api(`/api/caja/${apertura.body.id}/movimientos`, {
      method: 'POST', body: JSON.stringify({ tipo: 'Aporte', monto: 20, concepto: 'Cambio adicional' }),
    }, employeeBToken);
    const retiro = await api(`/api/caja/${apertura.body.id}/movimientos`, {
      method: 'POST', body: JSON.stringify({ tipo: 'Retiro', monto: 10, concepto: 'Mensajería en efectivo' }),
    }, employeeBToken);
    assert.equal(aporte.response.status, 201, JSON.stringify(aporte.body));
    assert.equal(retiro.response.status, 201, JSON.stringify(retiro.body));

    const retiroEmpleado = await api(`/api/caja/${apertura.body.id}/cierre`, {
      method: 'POST', body: JSON.stringify({ efectivoContado: 280, retiroDueno: 80 }),
    }, employeeBToken);
    assert.equal(retiroEmpleado.response.status, 403, JSON.stringify(retiroEmpleado.body));

    const cierre = await api(`/api/caja/${apertura.body.id}/cierre`, {
      method: 'POST', body: JSON.stringify({ efectivoContado: 280, retiroDueno: 80, observaciones: 'Caja cuadrada' }),
    }, ownerAToken);
    assert.equal(cierre.response.status, 200, JSON.stringify(cierre.body));
    assert.equal(Number(cierre.body.efectivo_esperado_cierre), 280);
    assert.equal(Number(cierre.body.diferencia_cierre), 0);
    assert.equal(Number(cierre.body.saldo_final), 200);

    const correccionEmpleado = await api(`/api/caja/${apertura.body.id}/correccion`, {
      method: 'PUT', body: JSON.stringify({ saldoInicial: 100, efectivoContado: 280, retiroDueno: 80, motivo: 'Intento sin autorización' }),
    }, employeeBToken);
    assert.equal(correccionEmpleado.response.status, 403, JSON.stringify(correccionEmpleado.body));

    const gastoTardio = await api('/api/gastos', {
      method: 'POST', body: JSON.stringify({ fecha: '2026-08-20', categoria: 'Otros', concepto: 'Gasto registrado tarde', monto: 5, metodoPago: 'Efectivo' }),
    }, ownerAToken);
    assert.equal(gastoTardio.response.status, 201, JSON.stringify(gastoTardio.body));
    const historialConRevision = await api('/api/caja?desde=2026-08-20&hasta=2026-08-20', {}, ownerAToken);
    assert.equal(historialConRevision.response.status, 200, JSON.stringify(historialConRevision.body));
    assert.equal(historialConRevision.body[0].requiere_revision, true);
    assert.equal(Number(historialConRevision.body[0].efectivo_esperado_actual), 275);

    const corregido = await api(`/api/caja/${apertura.body.id}/correccion`, {
      method: 'PUT',
      body: JSON.stringify({ saldoInicial: 100, efectivoContado: 275, retiroDueno: 75, motivo: 'Se agregó un gasto en efectivo después del cierre' }),
    }, ownerAToken);
    assert.equal(corregido.response.status, 200, JSON.stringify(corregido.body));
    assert.equal(Number(corregido.body.diferencia_cierre), 0);
    assert.equal(Number(corregido.body.saldo_final), 200);
    assert.equal(corregido.body.requiere_revision, false);

    const sugerencia = await api('/api/caja/apertura-sugerida?fecha=2026-08-21', {}, ownerAToken);
    assert.equal(sugerencia.response.status, 200, JSON.stringify(sugerencia.body));
    assert.equal(sugerencia.body.fecha_anterior, '2026-08-20');
    assert.equal(Number(sugerencia.body.saldo_sugerido), 200);
    const aperturaSiguiente = await api('/api/caja/apertura', {
      method: 'POST', body: JSON.stringify({ fecha: '2026-08-21', saldoInicial: 200 }),
    }, ownerAToken);
    assert.equal(aperturaSiguiente.response.status, 201, JSON.stringify(aperturaSiguiente.body));
    assert.equal(Number(aperturaSiguiente.body.diferencia_apertura), 0);
  });
});

describe('soporte auditado y privacidad', () => {
  test('el dueño exporta su empresa y un empleado no puede hacerlo', async () => {
    const exportacion = await descargarExcel(`/api/empresas/${empresaAId}/exportacion`, ownerAToken);
    assert.equal(exportacion.response.status, 200);
    assert.match(exportacion.response.headers.get('content-type') ?? '', /spreadsheetml/);
    assert.match(exportacion.response.headers.get('content-disposition') ?? '', /\.xlsx"$/);
    assert.match(exportacion.libro, /sheet name="Empresa"/);
    assert.match(exportacion.libro, /sheet name="Clientes"/);
    assert.ok(Object.keys(exportacion.archivos).some((nombre) => nombre.startsWith('xl/worksheets/sheet')));

    const prohibida = await api(`/api/empresas/${empresaAId}/exportacion`, {}, employeeBToken);
    assert.equal(prohibida.response.status, 400, JSON.stringify(prohibida.body));
    assert.match(prohibida.body.error.message, /sesión auditada de soporte/i);
  });

  test('el superadmin abre soporte, exporta y gestiona una solicitud', async () => {
    const sinAcceso = await api(`/api/empresas/${empresaAId}/exportacion`, {}, superAdminToken);
    assert.equal(sinAcceso.response.status, 400, JSON.stringify(sinAcceso.body));

    const acceso = await api('/api/soporte/accesos', {
      method: 'POST',
      body: JSON.stringify({ empresaId: empresaAId, motivo: 'Revisión solicitada por atención al cliente', duracionHoras: 2 }),
    }, superAdminToken);
    assert.equal(acceso.response.status, 201, JSON.stringify(acceso.body));
    assert.equal(acceso.body.estado, 'Activo');

    const exportacion = await descargarExcel(`/api/empresas/${empresaAId}/exportacion?accesoId=${acceso.body.id}`, superAdminToken);
    assert.equal(exportacion.response.status, 200);
    assert.match(exportacion.libro, /sheet name="Empresa"/);

    const clientes = await api('/api/clientes', {}, ownerAToken);
    const cliente = clientes.body[0];
    const solicitud = await api('/api/solicitudes-datos', {
      method: 'POST',
      body: JSON.stringify({
        empresaId: empresaAId,
        clienteId: cliente.id,
        tipo: 'Entrega',
        solicitanteNombre: cliente.nombre,
        solicitanteContacto: cliente.telefono || 'contacto@test.invalid',
        detalle: 'El cliente solicita una copia completa de su información.',
      }),
    }, superAdminToken);
    assert.equal(solicitud.response.status, 201, JSON.stringify(solicitud.body));

    const resolver = await api(`/api/solicitudes-datos/${solicitud.body.id}`, {
      method: 'PUT',
      body: JSON.stringify({ estado: 'Completada', resolucion: 'La información fue exportada y entregada al solicitante.' }),
    }, superAdminToken);
    assert.equal(resolver.response.status, 204, JSON.stringify(resolver.body));

    const visiblesDueno = await api(`/api/solicitudes-datos?empresaId=${empresaAId}`, {}, ownerAToken);
    assert.equal(visiblesDueno.response.status, 200, JSON.stringify(visiblesDueno.body));
    assert.equal(visiblesDueno.body.find((row: JsonObject) => Number(row.id) === Number(solicitud.body.id))?.estado, 'Completada');

    const cerrar = await api(`/api/soporte/accesos/${acceso.body.id}/cerrar`, { method: 'PUT' }, superAdminToken);
    assert.equal(cerrar.response.status, 204, JSON.stringify(cerrar.body));
    const despuesDeCerrar = await api(`/api/empresas/${empresaAId}/exportacion?accesoId=${acceso.body.id}`, {}, superAdminToken);
    assert.equal(despuesDeCerrar.response.status, 400, JSON.stringify(despuesDeCerrar.body));
  });
});

describe('seguridad de contraseñas y auditoría', () => {
  test('renueva una sesión válida y conserva su identidad', async () => {
    const refreshed = await api('/api/auth/refresh', { method: 'POST' }, ownerAToken);
    assert.equal(refreshed.response.status, 200, JSON.stringify(refreshed.body));
    assert.equal(refreshed.body.session.user.id, ownerAId);
    assert.equal(refreshed.body.session.user.email, 'owner-a@test.invalid');
    assert.equal(refreshed.body.session.must_change_password, false);
    assert.ok(Number(refreshed.body.session.expires_at) > Math.floor(Date.now() / 1000));

    const profile = await api('/api/perfil', {}, refreshed.body.session.access_token);
    assert.equal(profile.response.status, 200, JSON.stringify(profile.body));
  });

  test('no renueva sin una sesión autenticada', async () => {
    const refreshed = await api('/api/auth/refresh', { method: 'POST' });
    assert.equal(refreshed.response.status, 401, JSON.stringify(refreshed.body));
    assert.equal(refreshed.body.error.code, 'no_token');
  });

  test('una cuenta nueva solo accede después de reemplazar su contraseña temporal', async () => {
    const temporaryPassword = 'TemporaryPassword123!';
    const definitivePassword = 'OwnPasswordAfterLogin123!';
    const created = await api('/api/usuarios', {
      method: 'POST',
      body: JSON.stringify({ email: 'temporary-user@test.invalid', password: temporaryPassword }),
    }, superAdminToken);
    assert.equal(created.response.status, 201, JSON.stringify(created.body));

    const temporaryToken = await login('temporary-user@test.invalid', temporaryPassword);
    const blocked = await api('/api/perfil', {}, temporaryToken);
    assert.equal(blocked.response.status, 403, JSON.stringify(blocked.body));
    assert.equal(blocked.body.error.code, 'password_change_required');

    const changed = await api('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ password: definitivePassword }),
    }, temporaryToken);
    assert.equal(changed.response.status, 204, JSON.stringify(changed.body));

    const definitiveToken = await login('temporary-user@test.invalid', definitivePassword);
    const profile = await api('/api/perfil', {}, definitiveToken);
    assert.equal(profile.response.status, 200, JSON.stringify(profile.body));

    const directory = await api('/api/usuarios', {}, superAdminToken);
    assert.equal(directory.response.status, 200, JSON.stringify(directory.body));
    assert.equal(
      directory.body.find((row: JsonObject) => row.id === created.body.id)?.mustChangePassword,
      false
    );
  });

  test('un usuario normal no puede ver la auditoría ni restablecer contraseñas', async () => {
    const audit = await api('/api/auditoria', {}, ownerAToken);
    assert.equal(audit.response.status, 403, JSON.stringify(audit.body));

    const reset = await api(`/api/usuarios/${employeeAId}/password`, {
      method: 'PUT',
      body: JSON.stringify({ password: 'AnotherPassword123!' }),
    }, ownerAToken);
    assert.equal(reset.response.status, 403, JSON.stringify(reset.body));
  });

  test('el superadmin restablece la contraseña e invalida el JWT anterior', async () => {
    const newPassword = 'ReplacementPassword123!';
    const reset = await api(`/api/usuarios/${employeeAId}/password`, {
      method: 'PUT',
      body: JSON.stringify({ password: newPassword }),
    }, superAdminToken);
    assert.equal(reset.response.status, 204, JSON.stringify(reset.body));

    const oldSession = await api('/api/perfil', {}, employeeAToken);
    assert.equal(oldSession.response.status, 401, JSON.stringify(oldSession.body));
    assert.equal(oldSession.body.error.code, 'session_revoked');

    const oldRefresh = await api('/api/auth/refresh', { method: 'POST' }, employeeAToken);
    assert.equal(oldRefresh.response.status, 401, JSON.stringify(oldRefresh.body));
    assert.equal(oldRefresh.body.error.code, 'session_revoked');

    const oldLogin = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'employee-a@test.invalid', password: PASSWORD }),
    });
    assert.equal(oldLogin.response.status, 401, JSON.stringify(oldLogin.body));

    const temporaryToken = await login('employee-a@test.invalid', newPassword);
    const blockedByTemporaryPassword = await api('/api/perfil', {}, temporaryToken);
    assert.equal(blockedByTemporaryPassword.response.status, 403, JSON.stringify(blockedByTemporaryPassword.body));
    assert.equal(blockedByTemporaryPassword.body.error.code, 'password_change_required');

    const samePassword = await api('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ password: newPassword }),
    }, temporaryToken);
    assert.equal(samePassword.response.status, 409, JSON.stringify(samePassword.body));
    assert.equal(samePassword.body.error.code, 'same_password');

    const definitivePassword = 'DefinitivePassword123!';
    const change = await api('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ password: definitivePassword }),
    }, temporaryToken);
    assert.equal(change.response.status, 204, JSON.stringify(change.body));

    const consumedTemporarySession = await api('/api/perfil', {}, temporaryToken);
    assert.equal(consumedTemporarySession.response.status, 401, JSON.stringify(consumedTemporarySession.body));
    const definitiveToken = await login('employee-a@test.invalid', definitivePassword);
    const definitiveProfile = await api('/api/perfil', {}, definitiveToken);
    assert.equal(definitiveProfile.response.status, 200, JSON.stringify(definitiveProfile.body));

    const audit = await api('/api/auditoria', {}, superAdminToken);
    assert.equal(audit.response.status, 200, JSON.stringify(audit.body));
    assert.ok(audit.body.some((row: JsonObject) =>
      row.accion === 'usuario.password_restaurado' && row.objetivo_id === employeeAId
    ));
    assert.ok(audit.body.some((row: JsonObject) =>
      row.accion === 'usuario.password_cambiado' && row.objetivo_id === employeeAId
    ));
    assert.ok(audit.body.every((row: JsonObject) => !JSON.stringify(row).includes(newPassword)));
  });
});

describe('suspensión de empresa', () => {
  test('cierra sesiones, bloquea nuevos accesos y permite reactivar', async () => {
    const suspend = await api(`/api/empresas/${empresaAId}/estado`, {
      method: 'PUT', body: JSON.stringify({ estado: 'Suspendida' }),
    }, superAdminToken);
    assert.equal(suspend.response.status, 204, JSON.stringify(suspend.body));

    const oldSession = await api('/api/perfil', {}, ownerAToken);
    assert.equal(oldSession.response.status, 401, JSON.stringify(oldSession.body));

    const blockedLogin = await api('/api/auth/login', {
      method: 'POST', body: JSON.stringify({ email: 'owner-a@test.invalid', password: PASSWORD }),
    });
    assert.equal(blockedLogin.response.status, 403, JSON.stringify(blockedLogin.body));
    assert.equal(blockedLogin.body.error.code, 'company_suspended');

    const reactivate = await api(`/api/empresas/${empresaAId}/estado`, {
      method: 'PUT', body: JSON.stringify({ estado: 'Activa' }),
    }, superAdminToken);
    assert.equal(reactivate.response.status, 204, JSON.stringify(reactivate.body));
    assert.ok(await login('owner-a@test.invalid'));
  });
});
