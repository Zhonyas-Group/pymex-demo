/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Entrada } from '../types';
import { round2 } from './discount';

/**
 * Ganancia (margen) por producto.
 *
 * El costo de un producto NO es un valor fijo: cada Entrada guarda lo que se
 * pagó en esa compra (`precio_compra_historico`). Para estimar la ganancia
 * usamos el costo de la ÚLTIMA compra registrada de cada producto, que
 * representa lo que cuesta reponerlo hoy. Un producto sin compras aún no
 * tiene costo conocido.
 *
 * Nada de esto altera precios ni cálculos existentes: solo deriva números para
 * mostrarlos.
 */

/**
 * Mapa producto_id -> costo unitario de su última compra.
 * "Última" = la Entrada con el id más alto (el más reciente insertado).
 */
export function costoActualPorFlor(entradas: Entrada[]): Map<number, number> {
  const ultimaEntradaId = new Map<number, number>(); // producto_id -> id de entrada
  const costo = new Map<number, number>();            // producto_id -> costo

  for (const e of entradas) {
    const previo = ultimaEntradaId.get(e.producto_id);
    if (previo === undefined || e.id > previo) {
      ultimaEntradaId.set(e.producto_id, e.id);
      costo.set(e.producto_id, e.precio_compra_historico);
    }
  }
  return costo;
}

export interface Margen {
  costo: number;
  monto: number;      // precio_venta - costo (puede ser negativo si se vende bajo costo)
  porcentaje: number; // monto / precio_venta * 100 (0 si el precio de venta es 0)
}

/**
 * Costo unitario promedio ponderado acumulado hasta la fecha `fecha` para cada
 * producto de la sucursal `sucursalId`. Replica EXACTAMENTE la fórmula SQL del
 * servidor (validarPreciosVenta y GET /productos en server/routes/data.ts):
 *
 *   round(sum(cantidad*precio_compra_historico) / sum(cantidad), 2)
 *   where producto_id = p.id and sucursal_id = <sucursal> and fecha <= <fecha>
 *     and lower(observaciones) not like 'entrada compensatoria%'
 *
 * Así el "mínimo" mostrado en los inputs de precio de Facturas/Cotizaciones
 * coincide con el costo que la API valida para la FECHA del documento. Un
 * producto sin entradas (o los servicios, que nunca tienen stock) no aparece en
 * el mapa → costo 0 desde fuera.
 */
export function costoHistoricoPorProducto(
  entradas: Entrada[],
  sucursalId: number,
  fecha: string,
): Map<number, number> {
  const sumaCantidad = new Map<number, number>();
  const sumaMonto = new Map<number, number>();
  for (const e of entradas) {
    if (e.sucursal_id !== sucursalId) continue;
    if (String(e.fecha).slice(0, 10) > fecha) continue;
    if ((e.observaciones ?? '').toLowerCase().includes('entrada compensatoria')) continue;
    sumaCantidad.set(e.producto_id, (sumaCantidad.get(e.producto_id) ?? 0) + e.cantidad);
    sumaMonto.set(e.producto_id, (sumaMonto.get(e.producto_id) ?? 0) + e.cantidad * e.precio_compra_historico);
  }
  const resultado = new Map<number, number>();
  for (const [productoId, cantidad] of sumaCantidad) {
    if (cantidad > 0) resultado.set(productoId, round2((sumaMonto.get(productoId) ?? 0) / cantidad));
  }
  return resultado;
}

/**
 * Calcula el margen de un producto a partir de su precio de venta y del costo
 * de su última compra. Devuelve null cuando el producto todavía no tiene
 * compras (no hay costo con el que comparar).
 */
export function calcularMargen(precioVenta: number, costo: number | undefined): Margen | null {
  if (costo === undefined) return null;
  const monto = precioVenta - costo;
  const porcentaje = precioVenta > 0 ? (monto / precioVenta) * 100 : 0;
  return { costo, monto, porcentaje };
}
