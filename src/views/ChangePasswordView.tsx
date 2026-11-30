import React, { useState } from 'react';
import { AlertCircle, KeyRound } from 'lucide-react';
import { authClient } from '../authClient';

interface ChangePasswordViewProps {
  email: string;
  onLogout: () => void;
}

export default function ChangePasswordView({ email, onLogout }: ChangePasswordViewProps) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < 8 || password.length > 128) {
      setError('La nueva contraseña debe tener entre 8 y 128 caracteres.');
      return;
    }
    if (password !== confirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    const result = await authClient.changePassword(password);
    setLoading(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    window.sessionStorage.setItem('pymex_aviso_sesion', 'Contraseña actualizada. Inicia sesión con tu nueva contraseña.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-app px-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <KeyRound className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-txt-primary">Crea tu contraseña definitiva</h1>
          <p className="mt-2 text-sm leading-relaxed text-txt-secondary">
            La contraseña de <strong>{email}</strong> fue creada o restaurada por soporte y solo puede utilizarse una vez.
          </p>
        </div>

        {error && (
          <div className="mb-4 flex gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-password" className="block text-xs font-semibold uppercase tracking-wider text-txt-secondary">Nueva contraseña</label>
            <input id="new-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} disabled={loading} required className="mt-1 block w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </div>
          <div>
            <label htmlFor="confirm-password" className="block text-xs font-semibold uppercase tracking-wider text-txt-secondary">Confirmar contraseña</label>
            <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={loading} required className="mt-1 block w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-55">
            {loading ? 'Guardando…' : 'Guardar nueva contraseña'}
          </button>
        </form>

        <button type="button" onClick={onLogout} disabled={loading} className="mt-3 w-full rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-txt-secondary hover:bg-gray-50 disabled:opacity-55">
          Cerrar sesión
        </button>
        <p className="mt-5 text-center text-xs leading-relaxed text-txt-secondary">
          Si tampoco recuerdas la contraseña temporal, comunícate con soporte para que la restaure nuevamente.
        </p>
      </div>
    </div>
  );
}
