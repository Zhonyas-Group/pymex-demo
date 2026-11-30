// Sustituto de `jsonwebtoken` (solo HS256, lo único que usa el backend).
import { hmac } from '@noble/hashes/hmac.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { Buffer } from 'buffer';

export interface JwtPayload {
  [key: string]: any;
  sub?: string;
  iat?: number;
  exp?: number;
}

export class JsonWebTokenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'JsonWebTokenError';
  }
}

export class TokenExpiredError extends JsonWebTokenError {
  constructor(public readonly expiredAt: Date) {
    super('jwt expired');
    this.name = 'TokenExpiredError';
  }
}

const encoder = new TextEncoder();
const b64url = (value: Uint8Array | string) =>
  Buffer.from(typeof value === 'string' ? encoder.encode(value) : value).toString('base64url');

function signature(input: string, secret: string): string {
  return b64url(hmac(sha256, encoder.encode(secret), encoder.encode(input)));
}

export function sign(payload: Record<string, unknown>, secret: string, options: { expiresIn?: number; algorithm?: string } = {}): string {
  const now = Math.floor(Date.now() / 1000);
  const body: JwtPayload = { ...payload, iat: now };
  if (typeof options.expiresIn === 'number') body.exp = now + options.expiresIn;
  const head = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const content = b64url(JSON.stringify(body));
  return `${head}.${content}.${signature(`${head}.${content}`, secret)}`;
}

export function verify(token: string, secret: string, _options?: unknown): JwtPayload {
  const parts = String(token).split('.');
  if (parts.length !== 3) throw new JsonWebTokenError('jwt malformed');
  const [head, content, sig] = parts;
  if (signature(`${head}.${content}`, secret) !== sig) throw new JsonWebTokenError('invalid signature');
  const header = JSON.parse(Buffer.from(head, 'base64url').toString('utf8'));
  if (header.alg !== 'HS256') throw new JsonWebTokenError('invalid algorithm');
  const payload = JSON.parse(Buffer.from(content, 'base64url').toString('utf8')) as JwtPayload;
  if (typeof payload.exp === 'number' && payload.exp <= Math.floor(Date.now() / 1000)) {
    throw new TokenExpiredError(new Date(payload.exp * 1000));
  }
  return payload;
}

export default { sign, verify, JsonWebTokenError, TokenExpiredError };
