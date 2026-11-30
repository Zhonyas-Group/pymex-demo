import type { PerfilUsuario, Producto } from '../types';
import { precioSugeridoInterno } from './discount';

export type CommercialDocumentKind = 'cotizacion' | 'factura';

export interface CommercialDocumentDraftLine {
  productoId: number;
  cantidad: string;
  precioUnitario: string;
  descripcionLinea: string;
}

export interface CommercialDocumentDraftData {
  nombre: string;
  telefono: string;
  fecha: string;
  observaciones: string;
  fechaVencimiento: string;
  condicionesPago: string;
  aplicaItbis: boolean;
  lineas: CommercialDocumentDraftLine[];
}

export interface StoredCommercialDocumentDraft {
  version: 1;
  savedAt: string;
  data: CommercialDocumentDraftData;
}

const DRAFT_PREFIX = 'pymex_document_draft_v1';
const MAX_DRAFT_AGE_MS = 24 * 60 * 60 * 1000;

export function commercialDocumentDraftKey(
  kind: CommercialDocumentKind,
  perfil: PerfilUsuario
): string | null {
  if (!perfil.email || !perfil.empresaId || !perfil.sucursalActivaId) return null;
  return [
    DRAFT_PREFIX,
    kind,
    encodeURIComponent(perfil.email.trim().toLocaleLowerCase('es')),
    perfil.empresaId,
    perfil.sucursalActivaId,
  ].join(':');
}

export function hasMeaningfulCommercialDraft(data: CommercialDocumentDraftData): boolean {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return Boolean(
    data.nombre.trim()
    || data.telefono.trim()
    || (data.fecha && data.fecha !== today)
    || data.observaciones.trim()
    || data.fechaVencimiento
    || (data.condicionesPago.trim() && data.condicionesPago.trim() !== 'Contado')
    || data.aplicaItbis
    || data.lineas.length > 0
  );
}

export function saveCommercialDocumentDraft(
  key: string | null,
  data: CommercialDocumentDraftData
): void {
  if (!key || !hasMeaningfulCommercialDraft(data)) return;
  const draft: StoredCommercialDocumentDraft = {
    version: 1,
    savedAt: new Date().toISOString(),
    data,
  };
  try {
    window.sessionStorage.setItem(key, JSON.stringify(draft));
  } catch {
    // El formulario continúa funcionando aunque el navegador bloquee storage.
  }
}

export function loadCommercialDocumentDraft(key: string | null): StoredCommercialDocumentDraft | null {
  if (!key) return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Partial<StoredCommercialDocumentDraft>;
    const savedAt = Date.parse(draft.savedAt ?? '');
    if (
      draft.version !== 1
      || !draft.data
      || !Number.isFinite(savedAt)
      || Date.now() - savedAt > MAX_DRAFT_AGE_MS
      || !Array.isArray(draft.data.lineas)
    ) {
      window.sessionStorage.removeItem(key);
      return null;
    }
    return draft as StoredCommercialDocumentDraft;
  } catch {
    window.sessionStorage.removeItem(key);
    return null;
  }
}

export function removeCommercialDocumentDraft(key: string | null): void {
  if (!key) return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // No impide cerrar o guardar el documento.
  }
}

export function revalidateCommercialDraftLines(
  lines: CommercialDocumentDraftLine[],
  products: Producto[],
  costs: Map<number, number>
): { lines: CommercialDocumentDraftLine[]; adjusted: number } {
  const activeProducts = new Map(products.filter(product => product.estado === 'Activo').map(product => [product.id, product]));
  const physicalProducts = new Set<number>();
  const validLines: CommercialDocumentDraftLine[] = [];
  let adjusted = 0;

  for (const line of lines) {
    const product = activeProducts.get(line.productoId);
    const available = product?.tipo === 'Servicio'
      ? 1_000_000
      : Math.max(0, Math.floor(product?.stock_disponible ?? product?.cantidad_disponible ?? 0));
    if (!product || available < 1 || (product.tipo === 'Producto' && physicalProducts.has(product.id))) {
      adjusted++;
      continue;
    }
    if (product.tipo === 'Producto') physicalProducts.add(product.id);

    const requestedQuantity = Math.max(1, Math.floor(Number(line.cantidad) || 1));
    const quantity = Math.min(available, requestedQuantity);
    const minimum = product.tipo === 'Servicio' ? 0 : (costs.get(product.id) ?? product.costo_unitario ?? 0);
    const requestedPrice = Number(line.precioUnitario);
    const fallbackPrice = product.tipo === 'Servicio'
      ? product.precio_venta
      : precioSugeridoInterno(quantity, product.precio_venta, minimum);
    const price = Number.isFinite(requestedPrice)
      ? Math.max(minimum, product.tipo === 'Producto' ? Math.min(product.precio_venta, requestedPrice) : requestedPrice)
      : fallbackPrice;
    if (quantity !== requestedQuantity || price !== requestedPrice) adjusted++;
    validLines.push({
      productoId: product.id,
      cantidad: String(quantity),
      precioUnitario: String(price),
      descripcionLinea: line.descripcionLinea?.slice(0, 500) ?? '',
    });
  }

  return { lines: validLines, adjusted };
}
