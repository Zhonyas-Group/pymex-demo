// Prueba de humo del backend del demo en Node. Uso: node demo/scripts/probar-backend.mjs
import { ENV_DEMO } from '../runtime/entorno';

Object.assign(process.env, ENV_DEMO('http://localhost:3000/backend'));

const { abrirBaseDemo, marcarSembrado } = await import('../runtime/db');
const { iniciarServidorDemo, llamarApi, despachar } = await import('../runtime/servidor');
const { sembrarDemo, CUENTAS_DEMO, PASSWORD_DEMO } = await import('../runtime/sembrado');

let fallos = 0;
const ok = (cond: unknown, msg: string) => {
  console.log(`${cond ? '  ✓' : '  ✗'} ${msg}`);
  if (!cond) fallos += 1;
};
const espera = async (msg: string, fn: () => Promise<unknown>) => {
  try { await fn(); ok(false, `${msg} (debía fallar)`); } catch (e) { ok(true, `${msg} → ${(e as Error).message}`); }
};

const t0 = Date.now();
const base = await abrirBaseDemo();
console.log(`Esquema aplicado en ${Date.now() - t0} ms`);
await iniciarServidorDemo();
const t1 = Date.now();
const avisos: string[] = [];
await sembrarDemo((m) => { console.log('  ·', m); if (m.startsWith('(omitido)')) avisos.push(m); });
await marcarSembrado(base.db);
console.log(`Sembrado en ${Date.now() - t1} ms`);
ok(avisos.length === 0, `sembrado sin pasos omitidos (${avisos.length})`);

const tokens: Record<string, string> = {};
console.log('\nCuentas');
for (const cuenta of CUENTAS_DEMO) {
  const { session } = await llamarApi('POST', '/auth/login', { body: { email: cuenta.email, password: PASSWORD_DEMO } });
  tokens[cuenta.email] = session.access_token;
  const perfil = await llamarApi('GET', '/perfil', { token: session.access_token });
  ok(!session.must_change_password, `${cuenta.email}: ${perfil.empresaNombre ?? '—'} · ${perfil.rol ?? '—'} · permisos=${perfil.permisos.length} · superadmin=${perfil.esSuperAdmin} · sucursal=${perfil.sucursalActivaId}`);
}

console.log('\nDueño de la ferretería');
const dueno = tokens['dueno@test.com'];
const productos = await llamarApi<any[]>('GET', '/productos', { token: dueno });
ok(productos.length >= 13, `productos: ${productos.length}`);
const cemento = productos.find((p) => p.nombre.startsWith('Cemento'));
ok(cemento && Number(cemento.cantidad_disponible) === 40, `stock de cemento tras vender 20: ${cemento?.cantidad_disponible}`);
const facturas = await llamarApi<any[]>('GET', '/facturas', { token: dueno });
ok(facturas.length >= 4, `facturas: ${facturas.map((f) => `${f.numero_factura}(${f.estado}, saldo ${f.saldo_pendiente})`).join(', ')}`);
const cotizaciones = await llamarApi<any>('GET', '/cotizaciones/pagina', { token: dueno });
ok(cotizaciones.total >= 2, `cotizaciones: ${cotizaciones.rows.map((c: any) => `${c.numero_cotizacion}(${c.estado})`).join(', ')}`);
const hace30 = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(new Date(Date.now() - 30 * 86400000));
const hoyIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(new Date());
for (const ruta of ['/clientes', '/proveedores', '/entradas', '/salidas', '/citas', `/caja?desde=${hace30}&hasta=${hoyIso}`, '/sucursales', '/transferencias', '/anticipos', '/roles-plantilla', '/reportes/datos']) {
  const datos = await llamarApi('GET', ruta, { token: dueno });
  ok(datos != null, `GET ${ruta}: ${Array.isArray(datos) ? `${datos.length} filas` : 'ok'}`);
}
const clientes = await llamarApi<any[]>('GET', '/clientes', { token: dueno });
ok(clientes.some((c) => c.nombre === 'María Fernández' && c.telefono === '809-555-0101'), 'contactos cifrados se descifran para el dueño');
const mes = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(new Date()).slice(0, 7);
const resumen = await llamarApi('GET', `/reportes/mensual?mes=${mes}`, { token: dueno });
ok(resumen != null, `resumen financiero ${mes}`);
const excel = await despachar({ method: 'GET', path: `/api/reportes/mensual/exportacion?mes=${mes}`, headers: { authorization: `Bearer ${dueno}` }, body: null });
ok(excel.status === 200 && excel.body instanceof Uint8Array && excel.body.length > 1000, `exportación Excel: ${excel.status}, ${(excel.body as Uint8Array)?.length} bytes`);

console.log('\nImágenes');
const png = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
const presign = await llamarApi('POST', '/storage/presign', { token: dueno, body: { bucket: 'productos', path: 'x', contentType: 'image/png', size: png.length } });
const subida = await despachar({ method: 'PUT', path: new URL(presign.uploadUrl).pathname.replace(/^\/backend/, ''), headers: { 'content-type': 'image/png' }, body: png });
ok(subida.status === 200, `subida de imagen: ${subida.status} ${typeof subida.body === 'string' ? subida.body : ''}`);
const lectura = await despachar({ method: 'GET', path: new URL(presign.publicUrl).pathname.replace(/^\/backend/, ''), headers: {}, body: null });
ok(lectura.status === 200 && lectura.headers['content-type'] === 'image/png', `lectura de imagen: ${lectura.status}`);

console.log('\nPermisos');
await espera('ventas no puede crear productos', () => llamarApi('POST', '/productos', { token: tokens['ventas@test.com'], body: { tipo: 'Producto', nombre: 'X', precio_venta: 10, estado: 'Activo', stock_minimo: 0 } }));
const citasVentas = await llamarApi<any[]>('GET', '/citas', { token: tokens['ventas@test.com'] });
ok(citasVentas.length === 5, `ventas ve la agenda de la ferretería (${citasVentas.length} citas)`);

console.log('\nVendedor: venta completa');
const ventas = tokens['ventas@test.com'];
const bombillo = productos.find((p) => p.nombre.startsWith('Bombillo'));
const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(new Date());
const venta = await llamarApi('POST', '/facturas/pos', { token: ventas, body: { fecha: hoy, nombre: 'Cliente de mostrador', telefono: '809-555-9999', items: [{ producto_id: bombillo.id, cantidad: 3 }] } });
ok(Boolean(venta.numero), `factura POS del vendedor: ${venta.numero}`);

console.log('\nTransferencia entre sucursales');
const inventario = tokens['inventario@test.com'];
const [transferencia] = await llamarApi<any[]>('GET', '/transferencias', { token: inventario });
ok(transferencia?.estado === 'Solicitada', `inventario ve la solicitud de la Sucursal Norte (${transferencia?.estado})`);
await llamarApi('PUT', `/transferencias/${transferencia.id}/estado`, { token: inventario, body: { accion: 'aprobar', respuesta: 'Aprobada, sale hoy.' } });
await llamarApi('PUT', `/transferencias/${transferencia.id}/estado`, { token: inventario, body: { accion: 'despachar' } });
const sucursalesDueno = await llamarApi<any[]>('GET', '/sucursales', { token: dueno });
const norte = sucursalesDueno.find((s) => !s.es_principal);
await llamarApi('PUT', `/transferencias/${transferencia.id}/estado`, { token: dueno, sucursalId: Number(norte.id), body: { accion: 'recibir' } });
const [recibida] = await llamarApi<any[]>('GET', '/transferencias', { token: dueno, sucursalId: Number(norte.id) });
ok(recibida?.estado === 'Completada', `el dueño la recibe en la Sucursal Norte (${recibida?.estado})`);

console.log('\nVitrina pública');
const publica = await llamarApi('GET', '/empresas/by-slug/ferreteria-progreso');
ok(publica?.id, `slug ferreteria-progreso → empresa ${publica?.id}`);
const catalogo = await llamarApi<any[]>('GET', `/productos/publicos/${publica.id}`);
ok(catalogo.length > 0, `catálogo público: ${catalogo.length} ítems`);
const solicitud = await llamarApi('POST', '/cotizaciones/publica', { body: { empresaId: publica.id, fecha: hoy, nombre: 'Visitante Web', telefono: '809-555-1234', items: [{ producto_id: catalogo[0].id, cantidad: 1 }] } });
ok(solicitud != null, `cotización desde la vitrina: ${JSON.stringify(solicitud)}`);

console.log('\nSuperadmin');
const admin = tokens['admin@test.com'];
const empresas = await llamarApi<any[]>('GET', '/empresas', { token: admin });
ok(empresas.length === 1 && empresas[0].nombre === 'Ferretería El Progreso', `empresas: ${empresas.map((e) => `${e.nombre}(${e.miembrosActivos})`).join(', ')}`);
const usuarios = await llamarApi<any[]>('GET', '/usuarios', { token: admin });
ok(usuarios.length === 4 && usuarios.every((u) => u.email === 'admin@test.com' || u.empresaNombre === 'Ferretería El Progreso'), `usuarios: ${usuarios.map((u) => `${u.email}→${u.empresaNombre ?? 'plataforma'}`).join(', ')}`);
const auditoria = await llamarApi<any>('GET', '/auditoria', { token: admin });
ok(auditoria != null, `auditoría: ${Array.isArray(auditoria) ? auditoria.length : Object.keys(auditoria).join(',')}`);

console.log('\nAislamiento entre empresas (empresa temporal, solo en esta prueba)');
const { demoQuery } = await import('../runtime/shims/pg');
const bcrypt = (await import('bcryptjs')).default;
await demoQuery(
  `insert into auth.users (instance_id, id, aud, role, email, encrypted_password, must_change_password, confirmed_at, created_at, updated_at)
   values ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'otra@test.com', $1, false, now(), now(), now())`,
  [await bcrypt.hash(PASSWORD_DEMO, 4)]
);
await llamarApi('POST', '/empresas', { token: admin, body: { nombre: 'Otra Empresa', slug: 'otra-empresa', email: 'otra@test.com' } });
const otra = (await llamarApi('POST', '/auth/login', { body: { email: 'otra@test.com', password: PASSWORD_DEMO } })).session.access_token;
const productosOtra = await llamarApi<any[]>('GET', '/productos', { token: otra });
ok(productosOtra.every((p) => !p.nombre.startsWith('Cemento')), `otra empresa no ve el catálogo de la ferretería (${productosOtra.length} ítems propios)`);
const clientesOtra = await llamarApi<any[]>('GET', '/clientes', { token: otra });
ok(!clientesOtra.some((c) => c.nombre === 'María Fernández'), `otra empresa no ve los clientes de la ferretería (${clientesOtra.length})`);
await espera('otra empresa no puede anular una factura de la ferretería', () => llamarApi('PUT', `/facturas/${facturas[0].id}/anular`, { token: otra, body: { motivo: 'prueba de aislamiento' } }));

console.log('\nAlcance "solo sus propios registros"');
const miembros = await llamarApi<any[]>('GET', `/empresas/${publica.id}/miembros`, { token: dueno });
const miembroVentas = miembros.find((m) => m.email === 'ventas@test.com');
await llamarApi('PUT', `/miembros/${miembroVentas.id}`, { token: dueno, body: { rol: 'empleado', permisos: miembroVentas.permisos, estado: 'Activo', alcance_datos: 'propio' } });
const ventasPropio = (await llamarApi('POST', '/auth/login', { body: { email: 'ventas@test.com', password: PASSWORD_DEMO } })).session.access_token;
const facturasPropias = await llamarApi<any[]>('GET', '/facturas', { token: ventasPropio });
ok(facturasPropias.length === 1 && facturasPropias[0].numero_factura === venta.numero, `ventas con alcance propio solo ve su factura (${facturasPropias.map((f) => f.numero_factura).join(', ')})`);

console.log(fallos ? `\n${fallos} comprobaciones fallaron` : '\nTodo correcto');
process.exit(fallos ? 1 : 0);
