import React from 'react';
import {
  Activity, AlertCircle, AlertTriangle, ArrowDownCircle, ArrowUpCircle,
  BarChart3, Calendar, CheckCircle2, Clock, FileSpreadsheet, Layers, Minus,
  Package, PackageMinus, Star, TrendingDown, TrendingUp, Wallet,
} from 'lucide-react';

const ICONS = {
  Activity, AlertCircle, AlertTriangle, ArrowDownCircle, ArrowUpCircle,
  BarChart3, Calendar, CheckCircle2, Clock, FileSpreadsheet, Layers,
  Package, PackageMinus, Star, TrendingUp, Wallet,
} as const;

interface TarjetaMetricaProps {
  id?: string;
  titulo: string;
  valor: string | number;
  iconName: keyof typeof ICONS;
  colorVariante: 'primary' | 'secondary' | 'success' | 'danger' | 'info' | 'warning' | 'emerald' | 'amber' | 'rose';
  subtexto?: string;
  indicador?: string;
  indicadorTipo?: 'success' | 'danger' | 'warning' | 'info' | 'neutral';
}

export default function TarjetaMetrica({
  id,
  titulo,
  valor,
  iconName,
  colorVariante,
  subtexto,
  indicador,
  indicadorTipo = 'neutral'
}: TarjetaMetricaProps) {
  const IconComponent = ICONS[iconName];

  // Neutral identity palette with subtle contrast between metric groups.
  const variantStyles = {
    primary:   { bgIcon: 'bg-primary/10 text-primary',          accent: 'from-primary/60 via-primary/15 to-transparent' },
    secondary: { bgIcon: 'bg-secondary/30 text-primary-dark',   accent: 'from-secondary via-secondary/30 to-transparent' },
    success:   { bgIcon: 'bg-primary-dark/10 text-primary-dark', accent: 'from-primary-dark/60 via-primary-dark/15 to-transparent' },
    danger:    { bgIcon: 'bg-primary/10 text-primary',           accent: 'from-primary/70 via-primary/20 to-transparent' },
    info:      { bgIcon: 'bg-secondary/25 text-primary-dark',   accent: 'from-primary-dark/55 via-secondary/25 to-transparent' },
    warning:   { bgIcon: 'bg-secondary/25 text-primary',        accent: 'from-primary/50 via-secondary/35 to-transparent' },
    emerald:   { bgIcon: 'bg-primary-dark/10 text-primary-dark', accent: 'from-primary-dark/60 via-primary-dark/15 to-transparent' },
    amber:     { bgIcon: 'bg-secondary/25 text-primary',        accent: 'from-primary/50 via-secondary/35 to-transparent' },
    rose:      { bgIcon: 'bg-primary/10 text-primary',          accent: 'from-primary/60 via-primary/15 to-transparent' },
  };

  const style = variantStyles[colorVariante] || variantStyles.primary;

  // Clean trend indicators tuned to the neutral palette.
  const indicatorStyles = {
    success: {
      bg: 'bg-primary-dark/10 text-primary-dark border border-primary-dark/15',
      icon: <TrendingUp className="w-3 h-3 text-primary-dark" />
    },
    danger: {
      bg: 'bg-primary/10 text-primary border border-primary/15',
      icon: <TrendingDown className="w-3 h-3 text-primary" />
    },
    warning: {
      bg: 'bg-secondary/25 text-primary-dark border border-secondary/50',
      icon: <TrendingUp className="w-3 h-3 text-primary-dark" />
    },
    info: {
      bg: 'bg-secondary/20 text-primary-dark border border-secondary/45',
      icon: <TrendingUp className="w-3 h-3 text-primary-dark" />
    },
    neutral: {
      bg: 'bg-gray-50 text-txt-secondary border border-gray-200',
      icon: <Minus className="w-3 h-3 text-txt-secondary" />
    }
  };

  const indStyle = indicatorStyles[indicadorTipo];

  return (
    <div
      id={id || `metric-${titulo.toLowerCase().replace(/\s+/g, '-')}`}
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-gray-100 bg-white/95 p-4 sm:p-6 shadow-[0_10px_28px_rgba(114,64,128,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:shadow-[0_18px_40px_rgba(114,64,128,0.1)]`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.accent}`} />

      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <span className="block break-words text-[11px] font-semibold uppercase tracking-[0.15em] sm:tracking-[0.28em] text-txt-secondary font-sans">
            {titulo}
          </span>
          <h3 className="mt-2 font-sans text-2xl sm:text-3xl font-extrabold leading-none tracking-tight text-txt-primary">
            {valor}
          </h3>
        </div>

        <div className={`flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-white/70 shadow-sm transition-transform duration-300 group-hover:scale-105 ${style.bgIcon}`}>
          {IconComponent && <IconComponent className="h-4 w-4 sm:h-5 sm:w-5" />}
        </div>
      </div>

      {(subtexto || indicador) && (
        <div className="mt-4 sm:mt-5 flex items-center justify-between gap-2 border-t border-gray-100 pt-3 sm:pt-4">
          {subtexto ? (
            <p className="max-w-[140px] truncate text-xs font-medium text-txt-secondary" title={subtexto}>
              {subtexto}
            </p>
          ) : (
            <div />
          )}

          {indicador && (
            <span className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${indStyle.bg}`}>
              {indStyle.icon}
              {indicador}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
