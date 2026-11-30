import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';

const PREFIX = 'pymex:v1';
const MASTER_KEY_LENGTH = 32;

function masterKey(): Buffer {
  const encoded = process.env.TENANT_DATA_MASTER_KEY?.trim() ?? '';
  const key = Buffer.from(encoded, 'base64');
  if (!encoded || key.length !== MASTER_KEY_LENGTH || key.toString('base64') !== encoded) {
    throw new Error('TENANT_DATA_MASTER_KEY debe ser una clave Base64 válida de exactamente 32 bytes.');
  }
  return key;
}

function tenantKey(empresaId: number, purpose: 'data' | 'index'): Buffer {
  if (!Number.isSafeInteger(empresaId) || empresaId <= 0) throw new Error('Empresa inválida para cifrado.');
  return Buffer.from(hkdfSync(
    'sha256',
    masterKey(),
    Buffer.from('pymex-tenant-encryption-v1'),
    Buffer.from(`empresa:${empresaId}:${purpose}`),
    MASTER_KEY_LENGTH
  ));
}

function aad(empresaId: number, scope: string): Buffer {
  return Buffer.from(`${PREFIX}:empresa:${empresaId}:${scope}`);
}

export function encryptTenantJson(empresaId: number, scope: string, value: Record<string, unknown>): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', tenantKey(empresaId, 'data'), iv);
  cipher.setAAD(aad(empresaId, scope));
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [PREFIX, empresaId, scope, iv.toString('base64url'), tag.toString('base64url'), encrypted.toString('base64url')].join(':');
}

export function decryptTenantJson(value: string): Record<string, unknown> {
  const [product, version, empresaText, scope, ivText, tagText, encryptedText, extra] = value.split(':');
  const empresaId = Number(empresaText);
  if (product !== 'pymex' || version !== 'v1' || extra !== undefined || !scope || !ivText || !tagText || !encryptedText) {
    throw new Error('El dato cifrado no tiene un formato reconocido.');
  }
  const decipher = createDecipheriv('aes-256-gcm', tenantKey(empresaId, 'data'), Buffer.from(ivText, 'base64url'));
  decipher.setAAD(aad(empresaId, scope));
  decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(encryptedText, 'base64url')),
    decipher.final(),
  ]).toString('utf8');
  const parsed = JSON.parse(plaintext);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('El contenido descifrado no es válido.');
  return parsed as Record<string, unknown>;
}

export function tenantBlindIndex(empresaId: number, scope: string, value: unknown): string | null {
  if (value == null || String(value).trim() === '') return null;
  const normalized = String(value).normalize('NFKC').trim().toLowerCase();
  return createHmac('sha256', tenantKey(empresaId, 'index'))
    .update(`${scope}:${normalized}`)
    .digest('base64url');
}

export function validateTenantEncryptionConfig(): void {
  masterKey();
}
