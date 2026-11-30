// Reemplazo de server/src/request-context.ts: misma lectura de X-Sucursal-ID,
// sin el registro JSON por petición (en el navegador solo ensucia la consola).
import type { DemoRequest, DemoResponse, NextFunction } from './express';

interface RequestContext {
  sucursalId: number | null;
  requestId: string;
}

let current: RequestContext | null = null;

export function requestContext(req: DemoRequest, res: DemoResponse, next: NextFunction) {
  const raw = req.header('x-sucursal-id');
  const parsed = raw == null ? Number.NaN : Number(raw);
  const sucursalId = Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  const requestId = globalThis.crypto.randomUUID();
  res.setHeader('X-Request-ID', requestId);
  current = { sucursalId, requestId };
  next();
}

export function requestedSucursalId(): number | null {
  return current?.sucursalId ?? null;
}

export function currentRequestId(): string | null {
  return current?.requestId ?? null;
}
