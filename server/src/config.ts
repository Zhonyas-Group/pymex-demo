const PLACEHOLDER_PARTS = ['your-super-secret', 'tu_', 'example'];

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Falta la variable de entorno obligatoria ${name}.`);
  if (PLACEHOLDER_PARTS.some((part) => value.toLowerCase().includes(part))) {
    throw new Error(`${name} todavía contiene un valor de ejemplo.`);
  }
  return value;
}

function validUrl(name: string): string {
  const value = required(name);
  try {
    return new URL(value).toString().replace(/\/$/, '');
  } catch {
    throw new Error(`${name} debe ser una URL absoluta válida.`);
  }
}

export function validateCoreConfig(): void {
  required('DATABASE_HOST');
  required('DATABASE_NAME');
  required('AUTHENTICATOR_PASSWORD');
  required('AUTH_ADMIN_PASSWORD');
  validUrl('SITE_URL');

  const secret = required('JWT_SECRET');
  if (secret.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres.');

  const tenantKey = required('TENANT_DATA_MASTER_KEY');
  const decodedTenantKey = Buffer.from(tenantKey, 'base64');
  if (decodedTenantKey.length !== 32 || decodedTenantKey.toString('base64') !== tenantKey) {
    throw new Error('TENANT_DATA_MASTER_KEY debe ser una clave Base64 válida de exactamente 32 bytes.');
  }

  const expiry = Number(process.env.JWT_EXPIRY ?? 3600);
  if (!Number.isInteger(expiry) || expiry < 300) {
    throw new Error('JWT_EXPIRY debe ser un entero de al menos 300 segundos.');
  }

  const maxSession = Number(process.env.JWT_MAX_SESSION_SECONDS ?? 28800);
  if (!Number.isInteger(maxSession) || maxSession < expiry) {
    throw new Error('JWT_MAX_SESSION_SECONDS debe ser un entero mayor o igual que JWT_EXPIRY.');
  }
}
