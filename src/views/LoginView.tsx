/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, AlertCircle, Package, Boxes, ReceiptText, BarChart3, LockKeyhole } from 'lucide-react';
import { authClient, isApiConfigured } from '../authClient';
import {
  isLocalAdminAuthEnabled,
  signInLocalAdmin,
  isLocalAccount,
} from '../utils/localAdminAuth';

interface LoginViewProps {
  id?: string;
  /**
   * Se invoca tras un inicio de sesión válido contra el servidor propio.
   * La sesión ya quedó establecida (ver src/authClient.ts); el componente
   * padre (App) reacciona al cambio de estado de autenticación y navega al panel.
   */
  onLoginSuccess?: () => void;
}

const TEST_PASSWORD = '12345678';
const TEST_ACCOUNTS = [
  { label: 'Superadmin', email: 'admin@test.com' },
  { label: 'Dueño · Ferretería', email: 'dueno@test.com' },
  { label: 'Ventas y caja', email: 'ventas@test.com' },
  { label: 'Inventario', email: 'inventario@test.com' },
  { label: 'Dueña · Salón', email: 'caribe@test.com' },
  { label: 'Estilista', email: 'empleado@test.com' },
] as const;

const showTestAccounts = import.meta.env.VITE_SHOW_TEST_ACCOUNTS === 'true';

export default function LoginView({ id, onLoginSuccess }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice] = useState(() => {
    const message = window.sessionStorage.getItem('pymex_aviso_sesion');
    window.sessionStorage.removeItem('pymex_aviso_sesion');
    return message;
  });

  const signIn = async (loginEmail: string, loginPassword: string) => {
    setError(null);

    if (!loginEmail.trim() || !loginPassword.trim()) {
      setError('Completa el correo y la contraseña.');
      return;
    }

    const esUsuarioLocal = isLocalAdminAuthEnabled()
      && isLocalAccount(loginEmail);

    if (esUsuarioLocal) {
      const localSession = signInLocalAdmin(loginEmail, loginPassword);
      if (!localSession) {
        setError('El correo o la contraseña no son correctos.');
        return;
      }

      onLoginSuccess?.();
      return;
    }

    if (!isApiConfigured()) {
      setError('El acceso no está disponible en este momento. Contacta al administrador.');
      return;
    }

    setLoading(true);

    // Validación real de credenciales contra el servidor propio (server/routes/auth.ts).
    const { error: authError } = await authClient.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });

    setLoading(false);

    if (authError) {
      // Mensajes específicos según el código que devuelve el servidor (ver
      // server/routes/auth.ts), para no mostrar un mensaje genérico de más.
      if (authError.code === 'invalid_credentials') {
        setError('El correo o la contraseña no son correctos.');
      } else if (authError.code === 'missing_fields') {
        setError('Completa el correo y la contraseña.');
      } else {
        setError(authError.message || 'No se pudo iniciar sesión. Inténtelo de nuevo.');
      }
      return;
    }

    // Sesión válida establecida. App detecta el cambio y abre el panel.
    onLoginSuccess?.();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await signIn(email, password);
  };

  const handleTestLogin = async (testEmail: string) => {
    setEmail(testEmail);
    setPassword(TEST_PASSWORD);
    await signIn(testEmail, TEST_PASSWORD);
  };

  return (
    <div
      id={id || 'login-container'}
      className="relative min-h-[100svh] grid bg-white pb-20 lg:grid-cols-[1fr_1fr] lg:pb-0"
    >
      <aside className="hidden flex-col justify-between border-r border-gray-200 bg-bg-app px-10 pb-24 pt-10 lg:flex xl:px-16">
        <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white"><Package className="h-5 w-5" /></span><span className="text-xl font-bold tracking-tight text-txt-primary">Pymex</span></div>
        <div className="mx-auto w-full max-w-lg py-14">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Tu espacio de trabajo</p>
          <h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-txt-primary xl:text-5xl">Todo en orden.<br /><span className="text-primary">Tu negocio, conectado.</span></h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-txt-secondary">Un solo lugar para gestionar tu operación y seguir avanzando con tu equipo.</p>
          <div className="mt-10 space-y-5 border-t border-gray-200 pt-7">
            {[
              { icon: Boxes, title: 'Inventario y sucursales', text: 'Mantén tus existencias organizadas.' },
              { icon: ReceiptText, title: 'Ventas y cobros', text: 'Da seguimiento a cada documento y pago.' },
              { icon: BarChart3, title: 'Información para decidir', text: 'Consulta la actividad de tu negocio.' },
            ].map(item => <div key={item.title} className="flex items-start gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-secondary/60 bg-white text-primary"><item.icon className="h-5 w-5" /></span><div><p className="text-sm font-bold text-txt-primary">{item.title}</p><p className="mt-1 text-sm text-txt-secondary">{item.text}</p></div></div>)}
          </div>
        </div>
        <p className="text-xs text-txt-secondary">Pymex &middot; Gestión empresarial</p>
      </aside>
      <div className="flex min-w-0 items-center justify-center px-6 py-12 sm:px-12 lg:py-16">
      <div className="w-full max-w-sm">

        <div className="mb-10 flex items-center gap-3 lg:hidden"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white"><Package className="h-5 w-5" /></span><span className="text-xl font-bold tracking-tight text-txt-primary">Pymex</span></div>
        <div className="mb-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-primary">Acceso a Pymex</p>
          <h1 className="text-3xl font-bold tracking-tight text-txt-primary">Inicia sesión</h1>
          <p className="mt-3 text-sm leading-relaxed text-txt-secondary">Ingresa con tu cuenta para continuar con la gestión de tu empresa.</p>
        </div>

        {/* Error notification alert */}
        {notice && !error && (
          <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800" role="status">
            {notice}
          </div>
        )}
        {error && (
          <div id="login-error" className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg p-3 text-xs flex gap-2 mb-5" role="alert" aria-live="polite">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="login-email" className="block text-sm font-semibold text-txt-primary">
              Correo electrónico
            </label>
            <input
              type="email"
              id="login-email"
              autoComplete="username"
              className="block w-full border border-gray-200 rounded-lg px-3.5 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-txt-primary"
              placeholder="Ingrese su correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
              aria-describedby={error ? 'login-error' : undefined}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="login-password" className="block text-sm font-semibold text-txt-primary">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="login-password"
                autoComplete="current-password"
                className="block w-full border border-gray-200 rounded-lg pl-3.5 pr-10 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-txt-primary"
                placeholder="Ingrese su contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
                aria-describedby={error ? 'login-error' : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-txt-secondary hover:text-txt-primary transition-colors"
                disabled={loading}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-bold py-3 rounded-lg transition-colors flex items-center justify-center disabled:opacity-55"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Iniciando sesión…
              </span>
            ) : (
              'Iniciar sesión'
            )}
          </button>
        </form>

        {showTestAccounts && (
          <section className="mt-6 border-t border-gray-100 pt-5" aria-labelledby="test-accounts-title">
            <div className="mb-3 text-center">
              <h2 id="test-accounts-title" className="text-xs font-bold uppercase tracking-wider text-txt-primary">
                Accesos rápidos de prueba
              </h2>
              <p className="mt-1 text-[11px] text-txt-secondary">
                Contraseña para todos: <span className="font-mono font-semibold text-txt-primary">12345678</span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TEST_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => void handleTestLogin(account.email)}
                  disabled={loading}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 text-left transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-55"
                >
                  <span className="block text-xs font-semibold text-txt-primary">{account.label}</span>
                  <span className="block truncate text-[11px] text-txt-secondary">{account.email}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 border-t border-gray-100 pt-6">
          <LockKeyhole className="h-3.5 w-3.5 text-txt-secondary" aria-hidden="true" />
          <p className="text-[11px] text-txt-secondary">
            Acceso exclusivo del equipo autorizado
          </p>
        </div>
      </div>
      </div>
      <a href={import.meta.env.BASE_URL} className="absolute bottom-6 left-6 inline-flex items-center gap-2 rounded-md py-2 text-sm font-semibold text-txt-secondary transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:left-12 lg:bottom-8 lg:left-10 xl:left-16"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Volver al inicio</a>
    </div>
  );
}
