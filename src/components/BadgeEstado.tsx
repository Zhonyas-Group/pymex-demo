/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface BadgeEstadoProps {
  id?: string;
  estadoValor: string;
  mapeoColores?: Record<string, { bg: string; text: string }>;
}

const DEFAULT_MAP: Record<string, { bg: string; text: string }> = {
  // Quotation states
  'Pendiente': { bg: 'bg-secondary/25 text-primary-dark border-secondary/50', text: 'text-primary-dark' },
  'Aprobada': { bg: 'bg-primary-dark/10 text-primary-dark border-primary-dark/15', text: 'text-primary-dark' },
  'Rechazada': { bg: 'bg-primary/10 text-primary border-primary/15', text: 'text-primary' },

  // Product states
  'Activo': { bg: 'bg-primary-dark/10 text-primary-dark border-primary-dark/15', text: 'text-primary-dark' },
  'Inactivo': { bg: 'bg-gray-100 text-txt-secondary border-gray-200', text: 'text-txt-secondary' },

  // Factura states
  'Emitida': { bg: 'bg-primary-dark/10 text-primary-dark border-primary-dark/15', text: 'text-primary-dark' },
  'Anulada': { bg: 'bg-primary/10 text-primary border-primary/15', text: 'text-primary' },

  // Outbound / Salida motives
  'Venta': { bg: 'bg-primary-dark/10 text-primary-dark border-primary-dark/15', text: 'text-primary-dark' },
  'Merma': { bg: 'bg-primary/10 text-primary border-primary/15', text: 'text-primary' },
  'Daño': { bg: 'bg-primary/10 text-primary border-primary/15', text: 'text-primary' },
  'Uso interno': { bg: 'bg-secondary/25 text-primary-dark border-secondary/50', text: 'text-primary-dark' },
  'Otro': { bg: 'bg-gray-100 text-txt-secondary border-gray-200', text: 'text-txt-secondary' }
};

export default function BadgeEstado({
  id,
  estadoValor,
  mapeoColores
}: BadgeEstadoProps) {
  const map = mapeoColores || DEFAULT_MAP;
  const config = map[estadoValor] || { bg: 'bg-gray-100 text-txt-secondary border-gray-200' };

  return (
    <span
      id={id}
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5" aria-hidden="true" />
      {estadoValor}
    </span>
  );
}
