import { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { authClient, type Session } from '../authClient';

const WARNING_MS = 5 * 60 * 1000;

interface SessionExpiryNoticeProps {
  session: Session;
  onLogout: () => void | Promise<void>;
}

export default function SessionExpiryNotice({ session, onLogout }: SessionExpiryNoticeProps) {
  const [now, setNow] = useState(Date.now());
  const [visible, setVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setVisible(false);
    setError('');
    const expiresAt = session.expires_at * 1000;
    const showIn = Math.max(0, expiresAt - Date.now() - WARNING_MS);
    const show = () => {
      setNow(Date.now());
      setVisible(true);
    };
    if (showIn === 0) show();
    const timer = showIn > 0 ? window.setTimeout(show, showIn) : undefined;
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [session.access_token, session.expires_at]);

  useEffect(() => {
    if (!visible) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [visible]);

  if (!visible) return null;
  const remainingMs = Math.max(0, session.expires_at * 1000 - now);
  const remainingMinutes = Math.ceil(remainingMs / 60000);
  const remainingLabel = remainingMinutes <= 1 ? 'menos de un minuto' : `${remainingMinutes} minutos`;

  const continueSession = async () => {
    setRefreshing(true);
    setError('');
    const result = await authClient.refreshSession();
    setRefreshing(false);
    if (result.error) setError(result.error.message);
  };

  return (
    <aside
      className="fixed bottom-4 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-xl"
      role="alert"
      aria-live="assertive"
      aria-labelledby="session-expiry-title"
    >
      <div className="flex items-start gap-3">
        <Clock3 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p id="session-expiry-title" className="text-sm font-bold">Tu sesión terminará pronto</p>
          <p className="mt-1 text-xs leading-relaxed">
            Quedan {remainingLabel}. Continúa la sesión antes de guardar para no interrumpir tu trabajo.
          </p>
          {error && <p className="mt-2 text-xs font-semibold text-rose-700">{error}</p>}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={continueSession}
              disabled={refreshing || remainingMs === 0}
              className="rounded-lg bg-amber-900 px-4 py-2 text-xs font-bold text-white hover:bg-amber-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? 'Continuando…' : 'Continuar sesión'}
            </button>
            <button
              type="button"
              onClick={() => void onLogout()}
              disabled={refreshing}
              className="rounded-lg border border-amber-300 bg-white px-4 py-2 text-xs font-semibold hover:bg-amber-100 disabled:opacity-60"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
