import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { withAuthAdmin } from './db.js';

export interface AuthedRequest extends Request {
  userId?: string;
  userEmail?: string;
  passwordChangeRequired?: boolean;
  sessionVersion?: number;
  sessionStartedAt?: number;
}

const JWT_SECRET = process.env.JWT_SECRET!;

function tokenFromHeader(req: Request): string | null {
  const header = req.headers.authorization;
  return header?.startsWith('Bearer ') ? header.slice(7) : null;
}

async function authenticate(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
  allowPasswordChangeRequired: boolean
) {
  const token = tokenFromHeader(req);
  if (!token) {
    res.status(401).json({ error: { code: 'no_token', message: 'Sesión requerida.' } });
    return;
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as jwt.JwtPayload;
    if (typeof payload.sub !== 'string') {
      res.status(401).json({ error: { code: 'invalid_token', message: 'Sesión inválida o expirada.' } });
      return;
    }
    const userId = payload.sub;
    const tokenSessionVersion = Number.isInteger(payload.sessionVersion) ? payload.sessionVersion : 0;
    const userState = await withAuthAdmin(async (client) => {
      const { rows } = await client.query(
        'select session_version, must_change_password from auth.users where id = $1 limit 1',
        [userId]
      );
      return rows[0] ?? null;
    });
    if (!userState || userState.session_version !== tokenSessionVersion) {
      res.status(401).json({ error: { code: 'session_revoked', message: 'La sesión fue cerrada. Inicia sesión nuevamente.' } });
      return;
    }
    if (userState.must_change_password && !allowPasswordChangeRequired) {
      res.status(403).json({ error: { code: 'password_change_required', message: 'Debes reemplazar la contraseña temporal antes de continuar.' } });
      return;
    }
    req.userId = payload.sub as string;
    req.userEmail = payload.email as string | undefined;
    req.passwordChangeRequired = Boolean(userState.must_change_password);
    req.sessionVersion = tokenSessionVersion;
    const sessionStartedAt = Number.isInteger(payload.sessionStartedAt)
      ? Number(payload.sessionStartedAt)
      : Number(payload.iat);
    req.sessionStartedAt = Number.isInteger(sessionStartedAt) && sessionStartedAt > 0
      ? sessionStartedAt
      : Math.floor(Date.now() / 1000);
    next();
  } catch {
    res.status(401).json({ error: { code: 'invalid_token', message: 'Sesión inválida o expirada.' } });
  }
}

/** Rutas del panel: exige JWT válido y una contraseña definitiva. */
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  return authenticate(req, res, next, false);
}

/** Únicamente permite completar el reemplazo de una contraseña temporal. */
export function requireAuthForPasswordChange(req: AuthedRequest, res: Response, next: NextFunction) {
  return authenticate(req, res, next, true);
}

/** Vitrina pública: no exige sesión, pero si viene un token válido lo resuelve. */
export async function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const token = tokenFromHeader(req);
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as jwt.JwtPayload;
      if (typeof payload.sub === 'string') {
        const userId = payload.sub;
        const tokenSessionVersion = Number.isInteger(payload.sessionVersion) ? payload.sessionVersion : 0;
        const userState = await withAuthAdmin(async (client) => {
          const { rows } = await client.query(
            'select session_version, must_change_password from auth.users where id = $1 limit 1',
            [userId]
          );
          return rows[0] ?? null;
        });
        if (userState && userState.session_version === tokenSessionVersion && !userState.must_change_password) {
          req.userId = userId;
          req.userEmail = payload.email as string | undefined;
        }
      }
    } catch {
      // Token inválido en ruta pública: se ignora, sigue como visitante anónimo.
    }
  }
  next();
}
