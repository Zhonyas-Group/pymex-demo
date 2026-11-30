import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { withAuthAdmin, withTx } from '../db.js';
import { type AuthedRequest, requireAuthForPasswordChange } from '../auth.js';
import { asyncHandler, registrarAuditoria } from '../helpers.js';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_EXPIRY = Number(process.env.JWT_EXPIRY ?? 3600);
const JWT_MAX_SESSION_SECONDS = Number(process.env.JWT_MAX_SESSION_SECONDS ?? 28800);

function createSessionToken(user: {
  id: string;
  email: string;
  sessionVersion: number;
  mustChangePassword: boolean;
  sessionStartedAt: number;
}) {
  const now = Math.floor(Date.now() / 1000);
  const maxExpiresAt = user.sessionStartedAt + JWT_MAX_SESSION_SECONDS;
  const expiresIn = Math.min(JWT_EXPIRY, maxExpiresAt - now);
  if (expiresIn <= 0) return null;

  const access_token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      sessionVersion: user.sessionVersion,
      sessionStartedAt: user.sessionStartedAt,
    },
    JWT_SECRET,
    { expiresIn, algorithm: 'HS256' }
  );
  return {
    access_token,
    expires_at: now + expiresIn,
    must_change_password: user.mustChangePassword,
    user: { id: user.id, email: user.email },
  };
}

// Hash bcrypt inválido (nunca coincide con ninguna contraseña real) usado
// para mantener el tiempo de respuesta constante cuando el correo no existe
// — sin esto, un intento con correo inexistente responde más rápido que uno
// con correo real (se salta bcrypt.compare por completo), lo que deja
// enumerar correos válidos por temporización.
const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8gT7z0hV.o5s0oXjA5s5S2M2C7NqW.';

// Fuerza bruta: 10 fallos por IP cada 15 min. Los accesos válidos no consumen
// el cupo, para no bloquear oficinas donde muchos usuarios comparten una NAT.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: { code: 'too_many_requests', message: 'Demasiados intentos. Intenta de nuevo en unos minutos.' } },
});

/**
 * Reemplaza supabase.auth.signInWithPassword(). Responde con la misma forma
 * mínima de `Session` que el frontend ya espera (ver src/authClient.ts):
 * { access_token, expires_at, user: { id, email } }.
 */
router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: { code: 'missing_fields', message: 'Correo y contraseña son obligatorios.' } });
      return;
    }
    const user = await withAuthAdmin(async (client) => {
      const { rows } = await client.query(
        'select id, email, encrypted_password, session_version, must_change_password from auth.users where email = $1 limit 1',
        [String(email).trim().toLowerCase()]
      );
      return rows[0] ?? null;
    });
    // Siempre corre bcrypt.compare, incluso sin usuario (contra un hash dummy)
    // — mantiene el tiempo de respuesta constante entre "correo no existe" y
    // "contraseña incorrecta".
    const valido = await bcrypt.compare(password, user?.encrypted_password ?? DUMMY_HASH);
    if (!user || !valido) {
      res.status(401).json({ error: { code: 'invalid_credentials', message: 'Correo o contraseña incorrectos.' } });
      return;
    }
    const suspendido = await withTx('authenticated', user.id, async (client) => {
      const { rows } = await client.query(
        `select exists (
           select 1 from empresa_miembros m join empresas e on e.id = m.empresa_id
           where m.usuario_id = $1 and m.estado = 'Activo' and e.estado = 'Suspendida'
         ) and not public.es_super_administrador() as bloqueado`,
        [user.id]
      );
      return Boolean(rows[0]?.bloqueado);
    });
    if (suspendido) {
      res.status(403).json({ error: { code: 'company_suspended', message: 'La empresa está suspendida. Contacta al administrador de la plataforma.' } });
      return;
    }
    const session = createSessionToken({
      id: user.id,
      email: user.email,
      sessionVersion: user.session_version,
      mustChangePassword: Boolean(user.must_change_password),
      sessionStartedAt: Math.floor(Date.now() / 1000),
    });
    res.json({ session });
  })
);

router.post(
  '/refresh',
  requireAuthForPasswordChange,
  asyncHandler(async (req: AuthedRequest, res) => {
    const sessionStartedAt = req.sessionStartedAt ?? Math.floor(Date.now() / 1000);
    const session = createSessionToken({
      id: req.userId!,
      email: req.userEmail ?? '',
      sessionVersion: req.sessionVersion ?? 0,
      mustChangePassword: Boolean(req.passwordChangeRequired),
      sessionStartedAt,
    });
    if (!session) {
      res.status(401).json({
        error: {
          code: 'session_max_age',
          message: 'La jornada de sesión alcanzó su límite de seguridad. Inicia sesión nuevamente.',
        },
      });
      return;
    }
    res.json({ session });
  })
);

router.put(
  '/password',
  requireAuthForPasswordChange,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { password } = req.body ?? {};
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      res.status(400).json({ error: { code: 'invalid_password', message: 'La contraseña debe tener entre 8 y 128 caracteres.' } });
      return;
    }

    const result = await withAuthAdmin(async (client) => {
      const { rows } = await client.query(
        'select encrypted_password from auth.users where id = $1 limit 1',
        [req.userId]
      );
      if (!rows[0]) return 'missing' as const;
      if (await bcrypt.compare(password, rows[0].encrypted_password)) return 'same' as const;

      const encrypted = await bcrypt.hash(password, 10);
      await client.query(
        `update auth.users
         set encrypted_password = $1,
             must_change_password = false,
             session_version = session_version + 1,
             updated_at = now()
         where id = $2`,
        [encrypted, req.userId]
      );
      return 'updated' as const;
    });

    if (result === 'missing') {
      res.status(404).json({ error: { code: 'user_not_found', message: 'El usuario no existe.' } });
      return;
    }
    if (result === 'same') {
      res.status(409).json({ error: { code: 'same_password', message: 'La nueva contraseña debe ser diferente de la temporal.' } });
      return;
    }

    await withTx('authenticated', req.userId!, (client) =>
      registrarAuditoria(client, 'usuario.password_cambiado', 'usuario', req.userId!)
    );
    res.status(204).end();
  })
);

export default router;
