/**
 * Carrito de compras del catálogo.
 *
 * Guarda el identificador de cada concepto, producto, cantidad y observación en
 * un espacio de localStorage separado por empresa. El precio y el descuento se
 * derivan siempre de `productos` en el momento de mostrar, para no divergir de
 * lo que calcula el servidor.
 *
 * El hook `useCart` sincroniza todas las instancias montadas (catálogo, badge del
 * carrito, drawer) mediante un evento propio; también reacciona a cambios en otras
 * pestañas (evento `storage`).
 */

import { useCallback, useEffect, useState } from 'react';
import type { Producto } from '../types';

export interface CartItem {
  linea_id: string;
  producto_id: number;
  cantidad: number;
  descripcion_linea: string;
}

/**
 * Los servicios no tienen límite de inventario; el tope operativo evita valores
 * descontrolados y coincide con la validación general del servidor.
 */
export function disponibleDe(producto: Producto): number {
  if (producto.tipo === 'Servicio') return 1_000_000;
  return producto.stock_disponible ?? producto.cantidad_disponible;
}

const CART_UPDATED_EVENT = 'app:cart-updated';
let nextLineId = 0;

function cartStorageKey(empresaId: number | null | undefined): string {
  return `pymex_cart_v2_${empresaId && empresaId > 0 ? empresaId : 'sin_empresa'}`;
}

function crearLineaId(): string {
  nextLineId += 1;
  return `${Date.now().toString(36)}-${nextLineId.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function readCart(storageKey: string): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    let actualizado = false;
    const ids = new Set<string>();
    const items = parsed
      .map((it: any) => {
        let lineaId = typeof it.linea_id === 'string' && it.linea_id.trim() ? it.linea_id.trim() : crearLineaId();
        if (ids.has(lineaId)) lineaId = crearLineaId();
        ids.add(lineaId);
        const descripcion = typeof it.descripcion_linea === 'string' ? it.descripcion_linea : '';
        if (lineaId !== it.linea_id || descripcion !== it.descripcion_linea) actualizado = true;
        return {
          linea_id: lineaId,
          producto_id: Number(it.producto_id),
          cantidad: Math.floor(Number(it.cantidad)),
          descripcion_linea: descripcion,
        };
      })
      .filter((it: CartItem) => Number.isFinite(it.producto_id) && Number.isFinite(it.cantidad) && it.cantidad > 0);
    if (items.length !== parsed.length) actualizado = true;
    if (actualizado) window.localStorage.setItem(storageKey, JSON.stringify(items));
    return items;
  } catch {
    return [];
  }
}

function writeCart(storageKey: string, items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(storageKey, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
}

/** Hook del carrito. Todas las operaciones leen el estado fresco de localStorage
 *  (evita cierres obsoletos) y notifican al resto de instancias. */
export function useCart(empresaId?: number | null) {
  const storageKey = cartStorageKey(empresaId);
  const [items, setItems] = useState<CartItem[]>(() => readCart(storageKey));

  useEffect(() => {
    const sync = () => setItems(readCart(storageKey));
    sync();
    window.addEventListener(CART_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [storageKey]);

  /** Los servicios se agregan como conceptos separados; los productos físicos
   * conservan una sola línea para que el stock se controle en conjunto. */
  const addItem = useCallback((productoId: number, cantidad: number, disponible: number, separarLinea = false) => {
    const cur = readCart(storageKey);
    const tope = Math.max(0, Math.floor(disponible));
    if (tope <= 0) return;
    const idx = separarLinea ? -1 : cur.findIndex((i) => i.producto_id === productoId);
    const suma = Math.max(1, Math.floor(cantidad));
    if (idx >= 0) {
      const next = cur.map((i, k) =>
        k === idx ? { ...i, cantidad: Math.min(i.cantidad + suma, tope) } : i
      );
      writeCart(storageKey, next);
    } else {
      writeCart(storageKey, [...cur, {
        linea_id: crearLineaId(), producto_id: productoId,
        cantidad: Math.min(suma, tope), descripcion_linea: '',
      }]);
    }
  }, [storageKey]);

  /** Fija la cantidad exacta (1..disponible). Si baja de 1, elimina el ítem. */
  const setQty = useCallback((lineaId: string, cantidad: number, disponible: number) => {
    const cur = readCart(storageKey);
    const tope = Math.max(0, Math.floor(disponible));
    const q = Math.floor(cantidad);
    if (q <= 0) {
      writeCart(storageKey, cur.filter((i) => i.linea_id !== lineaId));
      return;
    }
    writeCart(storageKey, cur.map((i) => (i.linea_id === lineaId ? { ...i, cantidad: Math.min(q, tope) } : i)));
  }, [storageKey]);

  const increment = useCallback((lineaId: string, disponible: number) => {
    const cur = readCart(storageKey);
    const tope = Math.max(0, Math.floor(disponible));
    writeCart(storageKey, cur.map((i) => (i.linea_id === lineaId ? { ...i, cantidad: Math.min(i.cantidad + 1, tope) } : i)));
  }, [storageKey]);

  const decrement = useCallback((lineaId: string) => {
    const cur = readCart(storageKey);
    writeCart(
      storageKey,
      cur
        .map((i) => (i.linea_id === lineaId ? { ...i, cantidad: i.cantidad - 1 } : i))
        .filter((i) => i.cantidad > 0)
    );
  }, [storageKey]);

  const removeItem = useCallback((lineaId: string) => {
    writeCart(storageKey, readCart(storageKey).filter((i) => i.linea_id !== lineaId));
  }, [storageKey]);

  const setDescription = useCallback((lineaId: string, descripcion: string) => {
    writeCart(storageKey, readCart(storageKey).map((i) => i.linea_id === lineaId ? { ...i, descripcion_linea: descripcion } : i));
  }, [storageKey]);

  const clear = useCallback(() => {
    writeCart(storageKey, []);
  }, [storageKey]);

  const count = items.reduce((acc, i) => acc + i.cantidad, 0);

  return { items, count, addItem, setQty, increment, decrement, removeItem, setDescription, clear };
}
