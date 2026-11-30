import { History } from 'lucide-react';

interface DocumentDraftRecoveryProps {
  savedAt: string;
  onRecover: () => void;
  onDiscard: () => void;
}

export default function DocumentDraftRecovery({
  savedAt,
  onRecover,
  onDiscard,
}: DocumentDraftRecoveryProps) {
  const formatted = new Intl.DateTimeFormat('es-DO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(savedAt));

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-950" role="status">
      <div className="flex items-start gap-3">
        <History className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">Encontramos un borrador sin guardar</p>
          <p className="mt-1 text-xs leading-relaxed">
            Guardado {formatted}. Puedes recuperarlo o empezar de nuevo. Los productos y precios se validarán con la información actual.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={onRecover} className="rounded-lg bg-blue-800 px-4 py-2 text-xs font-bold text-white hover:bg-blue-900">
              Recuperar borrador
            </button>
            <button type="button" onClick={onDiscard} className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-xs font-semibold hover:bg-blue-100">
              Descartar y empezar de nuevo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
