import React from 'react';
import { CheckCircle2, Circle, X, ArrowRight } from 'lucide-react';

export interface PasoOnboarding {
  clave: string;
  etiqueta: string;
  hecho: boolean;
  ruta: string;
}

interface OnboardingChecklistProps {
  pasos: PasoOnboarding[];
  onNavigate: (ruta: string) => void;
  onCerrar: () => void;
}

export const DISMISS_KEY_PREFIX = 'app_onboarding_dismissed_';

export default function OnboardingChecklist({ pasos, onNavigate, onCerrar }: OnboardingChecklistProps) {
  if (pasos.length === 0) return null;
  const pendientes = pasos.filter((p) => !p.hecho);
  if (pendientes.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-[1.75rem] border border-primary/15 bg-gradient-to-br from-primary/5 via-white to-secondary/10 p-5 shadow-[0_10px_30px_rgba(114,64,128,0.05)]">
      <button
        type="button"
        onClick={onCerrar}
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-txt-secondary transition-colors hover:bg-white/60 hover:text-txt-primary"
        aria-label="Cerrar recordatorio de primeros pasos"
      >
        <X className="h-4 w-4" />
      </button>

      <div>
        <h2 className="text-sm font-bold text-txt-primary">Primeros pasos</h2>
        <p className="text-xs text-txt-secondary">
          {pendientes.length} {pendientes.length === 1 ? 'paso pendiente' : 'pasos pendientes'} para dejar tu empresa lista.
        </p>
      </div>

      <ul className="mt-4 space-y-2">
        {pasos.map((paso) => (
          <li key={paso.clave}>
            {paso.hecho ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-transparent px-3 py-2.5 text-sm text-txt-secondary">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-success" />
                <span className="line-through decoration-txt-secondary/40">{paso.etiqueta}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate(paso.ruta)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-gray-100 bg-white px-3 py-2.5 text-left text-sm font-semibold text-txt-primary shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <Circle className="h-4.5 w-4.5 shrink-0 text-primary" />
                <span className="flex-1">{paso.etiqueta}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
