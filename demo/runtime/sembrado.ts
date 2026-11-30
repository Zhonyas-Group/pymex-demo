// Datos de ejemplo del demo. Todo (salvo crear los logins, que en producción
// también se hace fuera del panel) pasa por la misma API y las mismas funciones
// SQL que usa Pymex en producción, así que los datos quedan exactamente como
// los dejaría un usuario real.
import bcrypt from 'bcryptjs';
import { demoQuery } from './shims/pg';
import { llamarApi } from './servidor';

export const PASSWORD_DEMO = '12345678';

export const CUENTAS_DEMO = [
  { email: 'admin@test.com', etiqueta: 'Superadmin', descripcion: 'Administra la plataforma: empresas, usuarios, soporte y auditoría.' },
  { email: 'dueno@test.com', etiqueta: 'Dueño · Ferretería', descripcion: 'Dueño de Ferretería El Progreso: acceso total a su empresa.' },
  { email: 'ventas@test.com', etiqueta: 'Ventas y caja', descripcion: 'Empleado de la ferretería: catálogo, cotizaciones, facturas, cobros y caja.' },
  { email: 'inventario@test.com', etiqueta: 'Inventario', descripcion: 'Empleado de la ferretería: productos, entradas, salidas, proveedores y transferencias.' },
  { email: 'caribe@test.com', etiqueta: 'Dueña · Salón', descripcion: 'Dueña de Salón Caribe, negocio de servicios con agenda de citas.' },
  { email: 'empleado@test.com', etiqueta: 'Estilista', descripcion: 'Empleada del salón que solo ve los registros que ella crea.' },
] as const;

const ZONA = 'America/Santo_Domingo';
function dia(desplazamiento = 0): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(new Date(Date.now() + desplazamiento * 86_400_000));
}

type Registro = (mensaje: string) => void;

async function login(email: string): Promise<string> {
  const { session } = await llamarApi<{ session: { access_token: string } }>('POST', '/auth/login', {
    body: { email, password: PASSWORD_DEMO },
  });
  return session.access_token;
}

/** Ejecuta un paso opcional: si falla, se registra y el sembrado continúa. */
async function opcional<T>(registro: Registro, etiqueta: string, paso: () => Promise<T>): Promise<T | null> {
  try {
    return await paso();
  } catch (error) {
    registro(`(omitido) ${etiqueta}: ${(error as Error).message}`);
    return null;
  }
}

async function crearLogins(): Promise<void> {
  const hash = await bcrypt.hash(PASSWORD_DEMO, 10);
  for (const cuenta of CUENTAS_DEMO) {
    await demoQuery(
      `insert into auth.users (
         instance_id, id, aud, role, email, encrypted_password, must_change_password,
         confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
         confirmation_token, recovery_token, email_change_token, email_change
       ) values (
         '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
         $1, $2, false, now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
         now(), now(), '', '', '', ''
       ) on conflict do nothing`,
      [cuenta.email, hash]
    );
  }
  await demoQuery(
    `insert into public.super_administradores (usuario_id)
     select id from auth.users where email = 'admin@test.com'
     on conflict do nothing`
  );
}

const PERMISOS_VENTAS = [
  'productos.ver', 'catalogo.usar', 'dashboard.kpis',
  'cotizaciones.ver', 'cotizaciones.crear', 'cotizaciones.editar', 'cotizaciones.cambiar_estado',
  'facturas.ver', 'facturas.crear', 'facturas.registrar_pago',
  'anticipos.ver', 'anticipos.registrar', 'anticipos.aplicar',
  'clientes.ver', 'clientes.crear', 'clientes.editar',
  'caja.ver', 'caja.abrir', 'caja.cerrar', 'caja.aportes', 'caja.retiros',
  'reportes.ver',
];
const PERMISOS_INVENTARIO = [
  'productos.ver', 'productos.crear', 'productos.editar', 'costos.ver',
  'entradas.ver', 'entradas.crear', 'salidas.ver', 'salidas.crear',
  'proveedores.ver', 'proveedores.crear', 'proveedores.editar',
  'transferencias.solicitar', 'transferencias.gestionar',
  'cotizaciones.ver', 'facturas.ver',
];
const PERMISOS_ESTILISTA = [
  'productos.ver', 'catalogo.usar',
  'cotizaciones.ver', 'cotizaciones.crear',
  'facturas.ver', 'facturas.crear', 'facturas.registrar_pago',
  'clientes.ver', 'clientes.crear', 'clientes.editar',
  'citas.ver', 'citas.crear', 'citas.editar',
  'reportes.ver',
];

interface Empresa { id: number }

async function crearEmpresa(admin: string, nombre: string, slug: string, email: string): Promise<Empresa> {
  const { empresa } = await llamarApi<{ empresa: Empresa }>('POST', '/empresas', { token: admin, body: { nombre, slug, email } });
  return empresa;
}

// Vincular un login existente a una empresa es una operación de superadmin
// (buscar_usuario_por_email); el dueño luego ajusta el alcance de datos.
async function agregarEmpleado(admin: string, token: string, empresaId: number, email: string, permisos: string[], alcance: 'empresa' | 'propio') {
  await llamarApi('POST', `/empresas/${empresaId}/miembros`, { token: admin, body: { email, rol: 'empleado', permisos } });
  if (alcance !== 'empresa') {
    const miembros = await llamarApi<any[]>('GET', `/empresas/${empresaId}/miembros`, { token });
    const miembro = miembros.find((m) => m.email === email);
    await llamarApi('PUT', `/miembros/${miembro.id}`, {
      token, body: { rol: 'empleado', permisos, estado: 'Activo', alcance_datos: alcance },
    });
  }
}

async function crearProducto(token: string, datos: Record<string, unknown>): Promise<number> {
  const fila = await llamarApi<{ id: number }>('POST', '/productos', { token, body: { estado: 'Activo', stock_minimo: 0, ...datos } });
  return Number(fila.id);
}

async function crearCliente(token: string, datos: Record<string, unknown>): Promise<number> {
  const fila = await llamarApi<{ id: number }>('POST', '/clientes', { token, body: datos });
  return Number(fila.id);
}

async function facturaPorNumero(token: string, numero: string) {
  const facturas = await llamarApi<any[]>('GET', '/facturas', { token });
  return facturas.find((f) => f.numero_factura === numero);
}

async function sembrarFerreteria(admin: string, registro: Registro): Promise<void> {
  const empresa = await crearEmpresa(admin, 'Ferretería El Progreso', 'ferreteria-progreso', 'dueno@test.com');
  const dueno = await login('dueno@test.com');
  await agregarEmpleado(admin, dueno, empresa.id, 'ventas@test.com', PERMISOS_VENTAS, 'empresa');
  await agregarEmpleado(admin, dueno, empresa.id, 'inventario@test.com', PERMISOS_INVENTARIO, 'empresa');
  registro('Ferretería El Progreso: empresa y equipo');

  await opcional(registro, 'datos de la ferretería', () => llamarApi('PUT', `/empresas/${empresa.id}/datos`, {
    token: dueno,
    body: {
      nombre: 'Ferretería El Progreso', razon_social: 'Ferretería El Progreso, SRL',
      telefono: '809-555-0100', whatsapp: '809-555-0100', correo: 'ventas@ferreteria-demo.com',
      direccion: 'Av. Las Américas 45, Santo Domingo Este',
      mensaje_documentos: 'Gracias por preferirnos. Documento generado en el entorno demo de Pymex.',
      mostrar_direccion_documentos: true,
    },
  }));
  await opcional(registro, 'plantilla de rol', () => llamarApi('POST', '/roles-plantilla', {
    token: dueno, body: { nombre: 'Vendedor de mostrador', permisos: PERMISOS_VENTAS },
  }));

  const norte = await opcional(registro, 'Sucursal Norte', () => llamarApi<{ id: number }>('POST', '/sucursales', {
    token: dueno, body: { nombre: 'Sucursal Norte', codigo: 'NORTE', direccion: 'Av. Hermanas Mirabal 120, Santo Domingo Norte', telefono: '809-555-0110' },
  }));

  const productos: Record<string, number> = {};
  const catalogo = [
    { nombre: 'Cemento gris 42.5 kg', categoria: 'Construcción', precio_venta: 520, stock_minimo: 10, entrada: [60, 430] },
    { nombre: 'Varilla corrugada 3/8" x 20 pies', categoria: 'Construcción', precio_venta: 365, stock_minimo: 20, entrada: [80, 290] },
    { nombre: 'Pintura acrílica blanca (galón)', categoria: 'Pinturas', precio_venta: 1250, stock_minimo: 5, entrada: [18, 950] },
    { nombre: 'Brocha de 3 pulgadas', categoria: 'Pinturas', precio_venta: 180, stock_minimo: 10, entrada: [35, 110] },
    { nombre: 'Tubo PVC 1/2" x 19 pies', categoria: 'Plomería', precio_venta: 185, stock_minimo: 20, entrada: [90, 130] },
    { nombre: 'Llave de paso 1/2"', categoria: 'Plomería', precio_venta: 420, stock_minimo: 6, entrada: [15, 300] },
    { nombre: 'Bombillo LED 9 W', categoria: 'Electricidad', precio_venta: 95, stock_minimo: 25, entrada: [150, 55] },
    { nombre: 'Cable THHN #12 (metro)', categoria: 'Electricidad', precio_venta: 48, stock_minimo: 100, entrada: [500, 32] },
    { nombre: 'Cinta métrica 5 m', categoria: 'Herramientas', precio_venta: 350, stock_minimo: 5, entrada: [4, 240] },
    { nombre: 'Martillo de uña 16 oz', categoria: 'Herramientas', precio_venta: 650, stock_minimo: 3, entrada: null },
  ] as const;
  for (const item of catalogo) {
    const id = await crearProducto(dueno, {
      tipo: 'Producto', nombre: item.nombre, categoria: item.categoria,
      precio_venta: item.precio_venta, stock_minimo: item.stock_minimo,
    });
    productos[item.nombre] = id;
    if (item.entrada) {
      await llamarApi('POST', '/entradas', {
        token: dueno,
        body: { fecha: dia(-21), producto_id: id, cantidad: item.entrada[0], precio_compra_historico: item.entrada[1], observaciones: 'Inventario inicial' },
      });
    }
  }
  for (const servicio of [
    { nombre: 'Instalación eléctrica básica', precio_venta: 1500, costo_estimado: 600 },
    { nombre: 'Entrega a domicilio', precio_venta: 300, costo_estimado: 120 },
    { nombre: 'Corte de tubería a la medida', precio_venta: 150, costo_estimado: 40 },
  ]) {
    productos[servicio.nombre] = await crearProducto(dueno, { tipo: 'Servicio', categoria: 'Servicios', ...servicio });
  }
  registro('Ferretería El Progreso: catálogo e inventario');

  const clientes: Record<string, number> = {};
  for (const cliente of [
    { nombre: 'María Fernández', telefono: '809-555-0101', correo: 'maria.fernandez@correo-demo.com', direccion: 'Los Mina, Santo Domingo Este' },
    { nombre: 'Constructora Los Prados, SRL', telefono: '809-555-0102', personaContacto: 'Ing. Pedro Almonte', correo: 'compras@losprados-demo.com', direccion: 'Calle 5 #12, Los Prados' },
    { nombre: 'José Ramírez', telefono: '829-555-0103' },
    { nombre: 'Taller Eléctrico Gómez', telefono: '849-555-0104', personaContacto: 'Luis Gómez' },
  ]) {
    clientes[cliente.nombre] = await crearCliente(dueno, cliente);
  }
  for (const proveedor of [
    { nombre: 'Luis Peña', empresa: 'Distribuidora Ferretera del Caribe', telefono: '809-555-0201', correo: 'ventas@dfcaribe-demo.com' },
    { nombre: 'Ana Castillo', empresa: 'Eléctricos Nacionales', telefono: '809-555-0202' },
    { nombre: 'Ramón Ortiz', empresa: 'Cementos y Agregados del Este', telefono: '829-555-0203' },
  ]) {
    await llamarApi('POST', '/proveedores', { token: dueno, body: proveedor });
  }
  registro('Ferretería El Progreso: clientes y proveedores');

  // Ventas de las últimas semanas.
  const credito = await opcional(registro, 'factura a crédito', () => llamarApi<{ numero: string }>('POST', '/facturas/pos', {
    token: dueno,
    body: {
      clienteId: clientes['Constructora Los Prados, SRL'], fecha: dia(-14), observaciones: 'Materiales para obra en Los Prados.',
      condicionesPago: 'Crédito 30 días', fechaVencimiento: dia(16),
      items: [
        { producto_id: productos['Cemento gris 42.5 kg'], cantidad: 20 },
        { producto_id: productos['Varilla corrugada 3/8" x 20 pies'], cantidad: 30 },
        { producto_id: productos['Entrega a domicilio'], cantidad: 1 },
      ],
    },
  }));
  if (credito) {
    const factura = await facturaPorNumero(dueno, credito.numero);
    if (factura) {
      await opcional(registro, 'abono parcial', () => llamarApi('POST', `/facturas/${factura.id}/pagos`, {
        token: dueno, body: { fecha: dia(-7), monto: 10000, metodoPago: 'Transferencia', referencia: 'TRX-458201', observaciones: 'Primer abono' },
      }));
    }
  }

  const contado = await opcional(registro, 'factura de contado', () => llamarApi<{ numero: string }>('POST', '/facturas/pos', {
    token: dueno,
    body: {
      clienteId: clientes['Taller Eléctrico Gómez'], fecha: dia(-6),
      items: [
        { producto_id: productos['Bombillo LED 9 W'], cantidad: 24 },
        { producto_id: productos['Cable THHN #12 (metro)'], cantidad: 100 },
      ],
    },
  }));
  if (contado) {
    const factura = await facturaPorNumero(dueno, contado.numero);
    const saldo = Number(factura?.saldo_pendiente ?? factura?.total ?? 0);
    if (factura && saldo > 0) {
      await opcional(registro, 'pago total', () => llamarApi('POST', `/facturas/${factura.id}/pagos`, {
        token: dueno, body: { fecha: dia(-6), monto: saldo, metodoPago: 'Efectivo' },
      }));
    }
  }

  // Cotización aprobada y facturada desde el módulo de cotizaciones.
  const aprobada = await opcional(registro, 'cotización a facturar', () => llamarApi<{ numero: string }>('POST', '/cotizaciones/admin', {
    token: dueno,
    body: {
      clienteId: clientes['José Ramírez'], fecha: dia(-10), observaciones: 'Remodelación de baño.',
      items: [
        { producto_id: productos['Tubo PVC 1/2" x 19 pies'], cantidad: 8 },
        { producto_id: productos['Llave de paso 1/2"'], cantidad: 2 },
        { producto_id: productos['Corte de tubería a la medida'], cantidad: 1 },
      ],
    },
  }));
  if (aprobada) {
    const pagina = await llamarApi<{ rows: any[] }>('GET', '/cotizaciones/pagina', { token: dueno });
    const lista = pagina.rows ?? [];
    const cotizacion = lista.find((c) => c.numero_cotizacion === aprobada.numero);
    if (cotizacion) {
      await opcional(registro, 'aprobar cotización', () => llamarApi('PUT', `/cotizaciones/${cotizacion.id}/estado`, { token: dueno, body: { estado: 'Aprobada' } }));
      await opcional(registro, 'facturar cotización', () => llamarApi('POST', `/facturas/desde-cotizacion/${cotizacion.id}`, { token: dueno, body: { fecha: dia(-9) } }));
    } else {
      registro('(omitido) no se encontró la cotización para aprobarla');
    }
  }

  await opcional(registro, 'cotización pendiente', () => llamarApi('POST', '/cotizaciones/admin', {
    token: dueno,
    body: {
      clienteId: clientes['María Fernández'], fecha: dia(-2), observaciones: 'Pintura de sala y comedor.',
      items: [
        { producto_id: productos['Pintura acrílica blanca (galón)'], cantidad: 3 },
        { producto_id: productos['Brocha de 3 pulgadas'], cantidad: 2 },
        { producto_id: productos['Instalación eléctrica básica'], cantidad: 1 },
      ],
    },
  }));

  // Caja del día, gastos y solicitud entre sucursales.
  await opcional(registro, 'apertura de caja', () => llamarApi('POST', '/caja/apertura', {
    token: dueno, body: { fecha: dia(0), saldoInicial: 5000, observaciones: 'Fondo de caja del día.' },
  }));
  await opcional(registro, 'venta de hoy', async () => {
    const venta = await llamarApi<{ numero: string }>('POST', '/facturas/pos', {
      token: dueno,
      body: {
        fecha: dia(0),
        items: [
          { producto_id: productos['Brocha de 3 pulgadas'], cantidad: 2 },
          { producto_id: productos['Cinta métrica 5 m'], cantidad: 1 },
        ],
      },
    });
    const factura = await facturaPorNumero(dueno, venta.numero);
    if (factura) {
      await llamarApi('POST', `/facturas/${factura.id}/pagos`, {
        token: dueno, body: { fecha: dia(0), monto: Number(factura.saldo_pendiente ?? factura.total), metodoPago: 'Efectivo' },
      });
    }
  });
  await opcional(registro, 'gasto de alquiler', () => llamarApi('POST', '/gastos', {
    token: dueno, body: { fecha: dia(-15), categoria: 'Alquiler', concepto: 'Alquiler del local', monto: 25000, metodoPago: 'Transferencia' },
  }));
  await opcional(registro, 'gasto de luz', () => llamarApi('POST', '/gastos', {
    token: dueno, body: { fecha: dia(-5), categoria: 'Servicios', concepto: 'Factura de electricidad', monto: 4800, metodoPago: 'Efectivo' },
  }));
  if (norte) {
    const sucursales = await llamarApi<any[]>('GET', '/sucursales', { token: dueno });
    const principal = sucursales.find((s) => s.es_principal);
    if (principal) {
      await opcional(registro, 'solicitud de transferencia', () => llamarApi('POST', '/transferencias', {
        token: dueno, sucursalId: Number(norte.id),
        body: {
          sucursalOrigenId: Number(principal.id), enviar: true, observaciones: 'Reposición para la Sucursal Norte.',
          items: [
            { producto_id: productos['Cemento gris 42.5 kg'], cantidad: 10 },
            { producto_id: productos['Bombillo LED 9 W'], cantidad: 30 },
          ],
        },
      }));
    }
  }
  registro('Ferretería El Progreso: ventas, caja y gastos');
}

async function sembrarSalon(admin: string, registro: Registro): Promise<void> {
  const empresa = await crearEmpresa(admin, 'Salón Caribe', 'salon-caribe', 'caribe@test.com');
  const dueno = await login('caribe@test.com');
  await agregarEmpleado(admin, dueno, empresa.id, 'empleado@test.com', PERMISOS_ESTILISTA, 'propio');
  registro('Salón Caribe: empresa y equipo');

  await opcional(registro, 'datos del salón', () => llamarApi('PUT', `/empresas/${empresa.id}/datos`, {
    token: dueno,
    body: {
      nombre: 'Salón Caribe', telefono: '809-555-0300', whatsapp: '809-555-0300', instagram: '@saloncaribe.demo',
      direccion: 'Av. Winston Churchill 88, Santo Domingo', mostrar_direccion_documentos: true,
    },
  }));
  await opcional(registro, 'colores del salón', () => llamarApi('PUT', `/empresas/${empresa.id}/tema`, {
    token: dueno, body: { tema: { primary: '#0F766E', secondary: '#F59E0B', background: '#F8FAFC' } },
  }));

  const items: Record<string, number> = {};
  for (const servicio of [
    { nombre: 'Corte de cabello', precio_venta: 500, costo_estimado: 120 },
    { nombre: 'Tinte completo', precio_venta: 2500, costo_estimado: 900 },
    { nombre: 'Manicure', precio_venta: 450, costo_estimado: 120 },
    { nombre: 'Pedicure', precio_venta: 600, costo_estimado: 150 },
    { nombre: 'Tratamiento capilar', precio_venta: 1800, costo_estimado: 600 },
  ]) {
    items[servicio.nombre] = await crearProducto(dueno, { tipo: 'Servicio', categoria: 'Servicios', ...servicio });
  }
  for (const producto of [
    { nombre: 'Shampoo profesional 1 L', precio_venta: 850, stock_minimo: 4, entrada: [12, 520] },
    { nombre: 'Acondicionador hidratante 1 L', precio_venta: 790, stock_minimo: 4, entrada: [10, 480] },
    { nombre: 'Esmalte de uñas', precio_venta: 250, stock_minimo: 10, entrada: [6, 140] },
  ]) {
    const id = await crearProducto(dueno, { tipo: 'Producto', categoria: 'Productos de belleza', nombre: producto.nombre, precio_venta: producto.precio_venta, stock_minimo: producto.stock_minimo });
    items[producto.nombre] = id;
    await llamarApi('POST', '/entradas', {
      token: dueno, body: { fecha: dia(-20), producto_id: id, cantidad: producto.entrada[0], precio_compra_historico: producto.entrada[1] },
    });
  }
  const clientes: Record<string, number> = {};
  for (const cliente of [
    { nombre: 'Laura Méndez', telefono: '809-555-0301' },
    { nombre: 'Carolina Báez', telefono: '829-555-0302', correo: 'carolina.baez@correo-demo.com' },
    { nombre: 'Rosa Peralta', telefono: '849-555-0303' },
  ]) {
    clientes[cliente.nombre] = await crearCliente(dueno, cliente);
  }
  registro('Salón Caribe: servicios, productos y clientes');

  const citas = [
    { cliente: 'Laura Méndez', servicio: 'Corte de cabello', fecha: dia(-2), inicio: '10:00', fin: '10:45', estado: 'Completada' },
    { cliente: 'Laura Méndez', servicio: 'Tratamiento capilar', fecha: dia(0), inicio: '10:00', fin: '11:00', estado: 'Confirmada' },
    { cliente: 'Carolina Báez', servicio: 'Tinte completo', fecha: dia(0), inicio: '15:00', fin: '17:00', estado: 'Pendiente' },
    { cliente: 'Rosa Peralta', servicio: 'Manicure', fecha: dia(1), inicio: '11:00', fin: '11:45', estado: 'Pendiente' },
    { cliente: 'Rosa Peralta', servicio: 'Pedicure', fecha: dia(3), inicio: '16:00', fin: '17:00', estado: 'Pendiente' },
  ];
  for (const cita of citas) {
    await opcional(registro, `cita ${cita.servicio}`, () => llamarApi('POST', '/citas', {
      token: dueno,
      body: {
        cliente_id: clientes[cita.cliente], producto_id: items[cita.servicio], titulo: `${cita.servicio} · ${cita.cliente}`,
        fecha: cita.fecha, hora_inicio: cita.inicio, hora_fin: cita.fin, estado: cita.estado,
        responsable: 'Estilista principal', recordatorio_minutos: 60,
      },
    }));
  }

  await opcional(registro, 'venta del salón', async () => {
    const venta = await llamarApi<{ numero: string }>('POST', '/facturas/pos', {
      token: dueno,
      body: {
        clienteId: clientes['Laura Méndez'], fecha: dia(-2),
        items: [
          { producto_id: items['Corte de cabello'], cantidad: 1 },
          { producto_id: items['Shampoo profesional 1 L'], cantidad: 1 },
        ],
      },
    });
    const factura = await facturaPorNumero(dueno, venta.numero);
    if (factura) {
      await llamarApi('POST', `/facturas/${factura.id}/pagos`, {
        token: dueno, body: { fecha: dia(-2), monto: Number(factura.saldo_pendiente ?? factura.total), metodoPago: 'Tarjeta', referencia: 'AUT-77310' },
      });
    }
  });
  await opcional(registro, 'cotización del salón', () => llamarApi('POST', '/cotizaciones/admin', {
    token: dueno,
    body: {
      clienteId: clientes['Carolina Báez'], fecha: dia(-1), observaciones: 'Paquete para boda.',
      items: [
        { producto_id: items['Tinte completo'], cantidad: 1 },
        { producto_id: items['Manicure'], cantidad: 3 },
        { producto_id: items['Pedicure'], cantidad: 3 },
      ],
    },
  }));
  registro('Salón Caribe: citas y ventas');
}

/** Siembra cuentas y datos. Lanza error solo si falla algo esencial (cuentas/empresas). */
export async function sembrarDemo(registro: Registro = () => undefined): Promise<void> {
  await crearLogins();
  registro('Cuentas de prueba');
  const admin = await login('admin@test.com');
  await sembrarFerreteria(admin, registro);
  await sembrarSalon(admin, registro);
}
