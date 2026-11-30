/**
 * Cliente de autenticación propio — reemplaza a supabase-js. El backend ya no
 * es Supabase (ver server/): esto habla con el servidor Node propio
 * (VITE_API_URL) y reproduce la MISMA forma mínima de `Session` que el resto
 * del código ya esperaba de Supabase Auth (expires_at, user.id, user.email),
 * para que App.tsx/data.ts no tuvieran que cambiar su lógica, solo su fuente.
 *
 * La sesión vive en sessionStorage: sobrevive recargas dentro de la pestaña,
 * pero se elimina al cerrarla. Nunca se guarda en localStorage. La renovación
 * es explícita y el servidor conserva un límite absoluto de jornada.
 */

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

export function isApiConfigured(): boolean {
  return Boolean(API_URL);
}

export interface Session {
  access_token: string;
  expires_at: number; // unix seconds
  must_change_password: boolean;
  user: { id: string; email: string };
}

const SESSION_KEY = 'app_session';
const SESSION_UPDATED_EVENT = 'app:session-updated';
let activeSession: Session | null = null;
let expiryTimer: ReturnType<typeof setTimeout> | null = null;
let refreshPromise: Promise<{ error: { message: string; code?: string } | null }> | null = null;

function setSessionNotice(message: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem('pymex_aviso_sesion', message);
  } catch {
    // El cierre de sesión sigue funcionando si el navegador bloquea storage.
  }
}

// Borra sesiones creadas por versiones anteriores, cuando el JWT se guardaba
// en localStorage y sobrevivía a una recarga completa de la página.
if (typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem(SESSION_KEY);
    const stored = window.sessionStorage.getItem(SESSION_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<Session>;
      if (
        typeof parsed.access_token === 'string'
        && typeof parsed.expires_at === 'number'
        && parsed.expires_at * 1000 > Date.now()
        && typeof parsed.user?.id === 'string'
        && typeof parsed.user?.email === 'string'
      ) {
        activeSession = { ...parsed, must_change_password: Boolean(parsed.must_change_password) } as Session;
      } else {
        window.sessionStorage.removeItem(SESSION_KEY);
      }
    }
  } catch {
    window.sessionStorage.removeItem(SESSION_KEY);
  }
}

function readSession(): Session | null {
  return activeSession;
}

function writeSession(session: Session | null): void {
  if (expiryTimer) {
    clearTimeout(expiryTimer);
    expiryTimer = null;
  }
  activeSession = session;
  if (session) {
    const remainingMs = session.expires_at * 1000 - Date.now();
    if (remainingMs <= 0) {
      activeSession = null;
    } else {
      expiryTimer = setTimeout(() => {
        setSessionNotice('Tu sesión venció. Inicia sesión nuevamente.');
        writeSession(null);
      }, Math.min(remainingMs, 2_147_483_647));
    }
  }
  if (typeof window === 'undefined') return;
  try {
    if (activeSession) {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(activeSession));
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // La sesión sigue funcionando en memoria si el navegador bloquea storage.
  }
  window.dispatchEvent(new Event(SESSION_UPDATED_EVENT));
}

type AuthChangeCallback = (event: 'SIGNED_IN' | 'SIGNED_OUT', session: Session | null) => void;

export const authClient = {
  /** Devuelve la sesión de la pestaña — se descarta sola si ya expiró. */
  async getSession(): Promise<{ data: { session: Session | null } }> {
    const session = readSession();
    if (session && session.expires_at * 1000 <= Date.now()) {
      writeSession(null);
      return { data: { session: null } };
    }
    return { data: { session } };
  },

  /** Se dispara al iniciar o cerrar sesión dentro de la pestaña actual. */
  onAuthStateChange(callback: AuthChangeCallback): { data: { subscription: { unsubscribe(): void } } } {
    const handler = () => {
      const session = readSession();
      callback(session ? 'SIGNED_IN' : 'SIGNED_OUT', session);
    };
    window.addEventListener(SESSION_UPDATED_EVENT, handler);
    return {
      data: {
        subscription: {
          unsubscribe() {
            window.removeEventListener(SESSION_UPDATED_EVENT, handler);
          },
        },
      },
    };
  },

  async signInWithPassword({
    email,
    password,
  }: {
    email: string;
    password: string;
  }): Promise<{ error: { message: string; code?: string } | null }> {
    if (!API_URL) {
      return { error: { message: 'La API no está configurada. Falta VITE_API_URL.' } };
    }
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: { message: body?.error?.message ?? 'No se pudo iniciar sesión.', code: body?.error?.code } };
    }
    writeSession(body.session as Session);
    return { error: null };
  },

  async signOut(notice?: string): Promise<void> {
    if (notice) setSessionNotice(notice);
    writeSession(null);
  },

  async refreshSession(): Promise<{ error: { message: string; code?: string } | null }> {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      if (!API_URL) {
        return { error: { message: 'La API no está configurada. Falta VITE_API_URL.' } };
      }
      const token = readSession()?.access_token;
      if (!token) return { error: { code: 'no_token', message: 'La sesión ya no está disponible.' } };

      try {
        const res = await fetch(`${API_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          const error = {
            message: body?.error?.message ?? 'No se pudo continuar la sesión.',
            code: body?.error?.code as string | undefined,
          };
          if (res.status === 401) {
            setSessionNotice(error.message);
            writeSession(null);
          }
          return { error };
        }
        writeSession(body.session as Session);
        return { error: null };
      } catch {
        return { error: { code: 'network_error', message: 'No pudimos conectar para continuar la sesión. Revisa tu conexión e inténtalo de nuevo.' } };
      }
    })();
    try {
      return await refreshPromise;
    } finally {
      refreshPromise = null;
    }
  },

  async changePassword(password: string): Promise<{ error: { message: string; code?: string } | null }> {
    if (!API_URL) {
      return { error: { message: 'La API no está configurada. Falta VITE_API_URL.' } };
    }
    const token = readSession()?.access_token;
    if (!token) return { error: { code: 'no_token', message: 'La sesión ya no está disponible.' } };

    const res = await fetch(`${API_URL}/api/auth/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ password }),
    });
    const body = res.status === 204 ? {} : await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: { message: body?.error?.message ?? 'No se pudo cambiar la contraseña.', code: body?.error?.code } };
    }
    writeSession(null);
    return { error: null };
  },
};

/** Helper para las llamadas de src/data.ts: token de la sesión activa, o null. */
export function getAccessToken(): string | null {
  return readSession()?.access_token ?? null;
}
