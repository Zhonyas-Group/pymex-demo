export type RolLocal = 'dueño' | 'empleado' | null;

export interface LocalAdminSession {
  email: string;
  username: string;
  nombre_completo: string;
  rol: RolLocal;
  permisos: string[];
  esSuperAdmin: boolean;
  empresaId: number | null;
}

export interface LocalCuenta {
  email: string;
  password: string;
  nombre: string;
  rol: RolLocal;
  permisos: string[];
  esSuperAdmin: boolean;
  empresaId: number | null;
  resumen: string;
}

const LOCAL_ADMIN_SESSION_KEY = 'app_local_admin_session';
let activeLocalAdminSession: LocalAdminSession | null = null;

// Empresa ficticia compartida por las cuentas que simulan pertenecer a un
// negocio (Dueño y empleados). Solo para previsualizar el panel localmente;
// el backend rechaza toda lectura/escritura sobre esta identidad sin sesión real.
const EMPRESA_LOCAL_ID = 999999;
const SUCURSAL_LOCAL_ID = 1;

// Elimina sesiones persistidas por versiones anteriores. El atajo local vive
// solo durante la carga actual, igual que la sesión real.
if (typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem(LOCAL_ADMIN_SESSION_KEY);
  } catch {
    // El acceso puede estar bloqueado por la configuración de privacidad.
  }
}

export function isLocalAdminAuthEnabled(): boolean {
  return import.meta.env.VITE_ENABLE_LOCAL_ADMIN === 'true';
}

export function getLocalAdminEmail(): string {
  return (import.meta.env.VITE_LOCAL_ADMIN_EMAIL || 'admin@local').trim().toLowerCase();
}

export function getLocalAdminPassword(): string {
  return import.meta.env.VITE_LOCAL_ADMIN_PASSWORD || 'Admin123!';
}

export function getLocalAdminName(): string {
  return (import.meta.env.VITE_LOCAL_ADMIN_NAME || 'Administrador local').trim();
}

/** Cuentas locales de desarrollo para simular los roles de producción.
 *  Todas comparten la misma contraseña configurada. Solo visibles cuando
 *  `VITE_ENABLE_LOCAL_ADMIN === 'true'`; no tienen sesión real, por lo que el
 *  backend rechaza todo acceso a datos de negocio (solo se navega la UI). */
export function getLocalAccounts(): LocalCuenta[] {
  const password = getLocalAdminPassword();
  return [
    {
      email: 'super@local',
      password,
      nombre: 'Super Admin',
      rol: null,
      permisos: [],
      esSuperAdmin: true,
      empresaId: null,
      resumen: 'Plataforma · gestiona empresas y membresías',
    },
    {
      email: 'dueno@local',
      password,
      nombre: 'Dueño',
      rol: 'dueño',
      permisos: [],
      esSuperAdmin: false,
      empresaId: EMPRESA_LOCAL_ID,
      resumen: 'Acceso total · equipo y configuración',
    },
    {
      email: 'ventas@local',
      password,
      nombre: 'Empleado · Ventas',
      rol: 'empleado',
      permisos: [
        'dashboard.kpis',
        'productos.ver',
        'catalogo.usar',
        'clientes.ver',
        'clientes.crear',
        'cotizaciones.ver',
        'cotizaciones.crear',
        'cotizaciones.cambiar_estado',
        'facturas.ver',
        'facturas.crear',
        'facturas.registrar_pago',
        'facturas.anular_pago',
        'anticipos.ver',
        'anticipos.registrar',
        'anticipos.anular',
        'anticipos.aplicar',
        'citas.ver',
        'citas.crear',
        'salidas.ver',
      ],
      esSuperAdmin: false,
      empresaId: EMPRESA_LOCAL_ID,
      resumen: 'Cotiza · factura · clientes y citas',
    },
    {
      email: 'inventario@local',
      password,
      nombre: 'Empleado · Inventario',
      rol: 'empleado',
      permisos: [
        'dashboard.kpis',
        'productos.ver',
        'catalogo.usar',
        'productos.crear',
        'productos.editar',
        'entradas.ver',
        'entradas.crear',
        'salidas.ver',
        'salidas.crear',
        'transferencias.solicitar',
        'transferencias.gestionar',
      ],
      esSuperAdmin: false,
      empresaId: EMPRESA_LOCAL_ID,
      resumen: 'Productos · entradas, salidas y transferencias',
    },
    {
      email: 'caja@local',
      password,
      nombre: 'Empleado · Caja',
      rol: 'empleado',
      permisos: [
        'caja.ver',
        'caja.abrir',
        'caja.cerrar',
        'caja.aportes',
        'caja.retiros',
        'gastos.ver',
        'gastos.crear',
      ],
      esSuperAdmin: false,
      empresaId: EMPRESA_LOCAL_ID,
      resumen: 'Cierre de caja y gastos',
    },
  ];
}

export function getLocalAccountByEmail(email: string): LocalCuenta | null {
  const normalizado = email.trim().toLowerCase();
  return getLocalAccounts().find((cuenta) => cuenta.email === normalizado) ?? null;
}

export function isLocalAccount(email: string): boolean {
  return getLocalAccountByEmail(email) !== null;
}

/** Identificador de la empresa ficticia compartida por las cuentas que simulan
 *  pertenecer a un negocio (ver `getLocalAccounts`). */
export function getLocalEmpresaId(): number {
  return EMPRESA_LOCAL_ID;
}

/** Sucursal ficticia de la empresa local para la navegación del panel. */
export function getLocalSucursalId(): number {
  return SUCURSAL_LOCAL_ID;
}

export function loadLocalAdminSession(): LocalAdminSession | null {
  return activeLocalAdminSession;
}

export function saveLocalAdminSession(session: LocalAdminSession): void {
  activeLocalAdminSession = session;
}

export function clearLocalAdminSession(): void {
  activeLocalAdminSession = null;
}

export function signInLocalAdmin(email: string, password: string): LocalAdminSession | null {
  if (!isLocalAdminAuthEnabled()) return null;

  const cuenta = getLocalAccountByEmail(email);
  if (!cuenta) return null;
  if (!email.trim() || !password) return null;
  if (password !== cuenta.password) return null;

  const session: LocalAdminSession = {
    email: cuenta.email,
    username: cuenta.email.split('@')[0] || 'admin',
    nombre_completo: cuenta.nombre,
    rol: cuenta.rol,
    permisos: cuenta.permisos,
    esSuperAdmin: cuenta.esSuperAdmin,
    empresaId: cuenta.empresaId,
  };

  saveLocalAdminSession(session);
  return session;
}
