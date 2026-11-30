import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useModalDialog } from '../hooks/useModalDialog';

interface ReasonDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: (motivo: string) => void | Promise<void>;
}

export default function ReasonDialog({ open, title, description, confirmLabel, tone = 'primary', busy, error, onCancel, onConfirm }: ReasonDialogProps) {
  const [motivo, setMotivo] = useState('');
  useEffect(() => { if (open) setMotivo(''); }, [open]);
  const { dialogRef } = useModalDialog(onCancel, open && !busy);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/45 p-3 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="reason-dialog-title">
      <form ref={dialogRef} onSubmit={(event) => { event.preventDefault(); if (motivo.trim().length >= 3) void onConfirm(motivo.trim()); }} className="my-3 w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
        <h2 id="reason-dialog-title" className="text-lg font-extrabold text-txt-primary">{title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-txt-secondary">{description}</p>
        <label className="mt-4 block text-xs font-bold text-txt-primary">Motivo obligatorio
          <textarea autoFocus required value={motivo} onChange={(event) => setMotivo(event.target.value)} className="mt-2 min-h-36 w-full resize-y rounded-xl border border-gray-200 p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Describe qué ocurrió y por qué se realiza esta acción…" />
        </label>
        {error && <p className="mt-2 text-xs font-semibold text-danger" role="alert">{error}</p>}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" disabled={busy} onClick={onCancel} className="h-10 rounded-xl border border-gray-200 px-4 text-xs font-bold disabled:opacity-50">Cancelar</button>
          <button disabled={busy || motivo.trim().length < 3} className={`h-10 rounded-xl px-4 text-xs font-bold text-white disabled:opacity-50 ${tone === 'danger' ? 'bg-danger' : 'bg-primary'}`}>{busy ? 'Guardando…' : confirmLabel}</button>
        </div>
      </form>
    </div>, document.body
  );
}
