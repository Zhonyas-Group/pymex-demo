/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Moneda única de la aplicación: peso dominicano (RD$).
 *
 * Este módulo SOLO da formato: no convierte, no redondea para calcular ni toca
 * los valores almacenados. Los importes históricos de la base de datos se
 * muestran tal cual, ahora rotulados en RD$.
 *
 * Formato: RD$ 1,234.56  (miles con coma, dos decimales, como se usa en RD).
 */
export const SIMBOLO_MONEDA = 'RD$';

export function formatearMoneda(valor: number): string {
  const numero = Number(valor);
  const seguro = Number.isFinite(numero) ? numero : 0;
  return `${SIMBOLO_MONEDA} ${seguro.toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}
