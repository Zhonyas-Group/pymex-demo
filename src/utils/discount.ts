/**
 * Descuentos por cantidad (compartidos por Catálogo, Carrito, Checkout y PDF).
 *
 * Reglas de negocio (por línea, según la cantidad de ese producto):
 *   • 24 o más  → 15%
 *   • 12 a 23   → 10%
 *   • 6 a 11    → 5%
 *   • menos de 6→ 0%
 *
 * El precio unitario con descuento se redondea a 2 decimales y el subtotal de
 * línea es (unitario_con_descuento × cantidad). La función pública de PostgreSQL
 * (crear_cotizacion_publica) aplica EXACTAMENTE la misma fórmula del lado del
 * servidor, para que lo mostrado y lo guardado coincidan al centavo.
 */

export interface DiscountInfo {
  /** Porcentaje de descuento aplicado (0, 5, 10 o 15). */
  percent: number;
  /** Precio unitario de lista (precio_venta). */
  unitOriginal: number;
  /** Precio unitario con descuento, redondeado a 2 decimales. */
  unitFinal: number;
  /** Total de línea sin descuento (unitOriginal × cantidad). */
  lineOriginal: number;
  /** Total de línea con descuento (unitFinal × cantidad). */
  lineFinal: number;
  /** Ahorro de la línea (lineOriginal − lineFinal). */
  saved: number;
}

/** Redondea a 2 decimales (moneda). Exportada para reutilizarla en otras utilidades. */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Porcentaje de descuento que corresponde a una cantidad. */
export function discountPercentFor(cantidad: number): number {
  if (cantidad >= 24) return 15;
  if (cantidad >= 12) return 10;
  if (cantidad >= 6) return 5;
  return 0;
}

/** Calcula el desglose de precios/descuento de una línea (flor + cantidad). */
export function getDiscount(cantidad: number, unitPrice: number): DiscountInfo {
  const qty = Math.max(0, Math.floor(cantidad));
  const percent = discountPercentFor(qty);
  const unitOriginal = unitPrice;
  const unitFinal = round2(unitPrice * (1 - percent / 100));
  const lineOriginal = round2(unitOriginal * qty);
  const lineFinal = round2(unitFinal * qty);
  return {
    percent,
    unitOriginal,
    unitFinal,
    lineOriginal,
    lineFinal,
    saved: round2(lineOriginal - lineFinal),
  };
}

/** Sugerencia interna: aplica el descuento por cantidad sin bajar del costo. */
export function precioSugeridoInterno(cantidad: number, precioVenta: number, costo = 0): number {
  return Math.max(getDiscount(cantidad, precioVenta).unitFinal, round2(Math.max(costo, 0)));
}
