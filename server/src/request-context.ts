import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

interface RequestContext {
  sucursalId: number | null;
  requestId: string;
}

const storage = new AsyncLocalStorage<RequestContext>();

export function requestContext(req: Request, res: Response, next: NextFunction) {
  const raw = req.header('x-sucursal-id');
  const parsed = raw == null ? Number.NaN : Number(raw);
  const sucursalId = Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  const suppliedRequestId = req.header('x-request-id');
  const requestId = suppliedRequestId && /^[A-Za-z0-9._-]{1,100}$/.test(suppliedRequestId)
    ? suppliedRequestId
    : randomUUID();
  res.setHeader('X-Request-ID', requestId);
  const startedAt = Date.now();
  res.on('finish', () => {
    if (req.path === '/health' && res.statusCode < 400) return;
    // Una línea JSON por solicitud facilita búsqueda y alertas sin registrar bodies ni tokens.
    console.log(JSON.stringify({
      level: 'info',
      event: 'http_request',
      requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
    }));
  });
  storage.run({ sucursalId, requestId }, next);
}

export function requestedSucursalId(): number | null {
  return storage.getStore()?.sucursalId ?? null;
}

export function currentRequestId(): string | null {
  return storage.getStore()?.requestId ?? null;
}
