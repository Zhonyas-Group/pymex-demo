import React, { useEffect, useState } from 'react';
import { FileText, X } from 'lucide-react';
import { useModalDialog } from '../hooks/useModalDialog';

interface LineObservationDialogProps {
  open: boolean;
  itemName: string;
  value: string;
  onSave: (value: string) => void;
  onClose: () => void;
}

export default function LineObservationDialog({
  open,
  itemName,
  value,
  onSave,
  onClose,
}: LineObservationDialogProps) {
  const [draft, setDraft] = useState(value);
  const { dialogRef } = useModalDialog<HTMLDivElement>(onClose, open);

  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  if (!open) return null;

  const save = () => {
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="line-observation-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className="my-3 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl sm:my-0 sm:max-h-[calc(100dvh-2rem)]">
        <div className="flex shrink-0 items-start gap-3 border-b border-gray-100 bg-gray-50 px-4 py-4 sm:px-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="line-observation-title" className="text-base font-bold text-txt-primary">Observación del concepto</h2>
            <p className="mt-0.5 truncate text-xs text-txt-secondary">{itemName}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-txt-secondary hover:bg-gray-200 hover:text-txt-primary" aria-label="Cerrar editor de observación">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <label htmlFor="line-observation-text" className="text-xs font-bold text-txt-primary">Detalle u observación</label>
          <p className="mt-1 text-xs text-txt-secondary">Escribe todo el contenido necesario; este campo no tiene un límite específico de caracteres.</p>
          <textarea
            id="line-observation-text"
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={12}
            placeholder="Medida, color, ubicación, instrucciones, alcance del trabajo u otros detalles…"
            className="mt-3 min-h-64 w-full resize-y rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm leading-relaxed text-txt-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-gray-100 bg-gray-50 px-4 py-4 sm:flex sm:justify-end sm:px-6">
          <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-txt-secondary hover:bg-gray-50">Cancelar</button>
          <button type="button" onClick={save} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-dark">Guardar observación</button>
        </div>
      </div>
    </div>
  );
}

interface LineObservationButtonProps {
  value: string;
  itemName: string;
  onClick: () => void;
  className?: string;
}

export function LineObservationButton({ value, itemName, onClick, className = '' }: LineObservationButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2 text-left transition-colors hover:border-primary/40 hover:bg-primary/5 ${className}`}
      aria-label={`${value ? 'Editar' : 'Agregar'} observación de ${itemName}`}
    >
      <span className="block text-[11px] font-semibold uppercase tracking-wide text-primary">{value ? 'Editar observación' : 'Agregar observación'}</span>
      <span className={`mt-0.5 block truncate text-xs ${value ? 'text-txt-primary' : 'text-txt-secondary'}`}>
        {value || 'Abre un cuadro amplio para escribir todos los detalles.'}
      </span>
    </button>
  );
}
