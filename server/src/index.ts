import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import dataRoutes from './routes/data.js';
import storageRoutes from './routes/storage.js';
import { validateCoreConfig } from './config.js';
import { currentRequestId, requestContext } from './request-context.js';
import { checkDatabaseHealth } from './db.js';
import { checkStorageHealth, storageDirectory } from './storage.js';
import { backfillTenantContactEncryption } from './tenant-encryption-maintenance.js';
import { validateTenantEncryptionConfig } from './tenant-crypto.js';

// En Docker las variables vienen del compose (docker-compose.yml). Para correr
// `npm run dev` fuera de Docker (contra el puerto de `db` expuesto en el
// host), este import carga server/.env si existe — ver server/.env.example.
validateCoreConfig();
validateTenantEncryptionConfig();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// SEC-L10: soporte para múltiples orígenes en SITE_URL (lista separada por comas)
const _allowedOrigins = (process.env.SITE_URL ?? '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: _allowedOrigins.length === 1 ? _allowedOrigins[0] : (_allowedOrigins.length > 1 ? _allowedOrigins : false),
  credentials: false,
}));
app.use((req, res, next) => {
  // SEC-L11: eliminar X-Forwarded-Prefix antes de que cualquier middleware lo lea
  delete req.headers['x-forwarded-prefix'];
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(requestContext);

// Las imágenes del catálogo no consumen la cuota de operaciones de la API.
app.use('/api/storage/local', express.static(storageDirectory, {
  dotfiles: 'deny', index: false, maxAge: '1y', immutable: true,
}));

// Límite general de la API por IP — defensa básica contra DoS/scraping
// agresivo. Los endpoints sensibles (login, cotización pública) tienen su
// propio límite más estricto encima de este (ver auth.ts/data.ts).
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 600,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: 'too_many_requests', message: 'Demasiadas solicitudes. Intenta de nuevo en unos minutos.' } },
  })
);

app.get('/health', async (_req, res) => {
  try {
    await checkDatabaseHealth();
  } catch {
    res.status(503).json({ ok: false, database: 'unavailable' });
    return;
  }
  try {
    await checkStorageHealth();
  } catch {
    res.status(503).json({ ok: false, database: 'ok', storage: 'unavailable' });
    return;
  }
  res.json({ ok: true, database: 'ok', storage: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api', dataRoutes);
app.use('/api/storage', storageRoutes);

// Error handler central: los RAISE EXCEPTION de PL/pgSQL (SECURITY DEFINER en
// supabase/*.sql) llegan aquí como Error con .code = 'P0001' y .message = el
// texto en español de la excepción — se reenvía TAL CUAL (src/data.ts hace
// pattern-matching sobre ese texto para decidir qué mostrarle al usuario).
// Cualquier otro error (bug real, conexión, etc.) se oculta tras un 500 genérico.
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (Number.isInteger(err?.status) && err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: { message: err.message } });
    return;
  }
  if (err?.code === 'P0001' && typeof err.message === 'string') {
    res.status(400).json({ error: { message: err.message } });
    return;
  }
  // eslint-disable-next-line no-console
  console.error(JSON.stringify({
    level: 'error',
    event: 'unhandled_request_error',
    requestId: currentRequestId(),
    message: err instanceof Error ? err.message : 'Unknown error',
    stack: process.env.NODE_ENV === 'production' ? undefined : err?.stack,
  }));
  res.status(500).json({ error: { message: 'Error interno del servidor.' } });
});

const encryptedContacts = await backfillTenantContactEncryption();
if (encryptedContacts > 0) {
  // eslint-disable-next-line no-console
  console.log(`Cifrado inicial completado para ${encryptedContacts} contactos.`);
}

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API escuchando en :${port}`);
});
