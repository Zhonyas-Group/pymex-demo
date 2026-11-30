// Variables de entorno del backend dentro del demo. Son públicas a propósito:
// cada visitante tiene su propia base local, así que no protegen nada real.
export function ENV_DEMO(apiBaseAbsoluta: string): Record<string, string> {
  return {
    NODE_ENV: 'production',
    JWT_SECRET: 'pymex-demo-jwt-local-del-navegador-sin-valor-real-0001',
    JWT_EXPIRY: '3600',
    JWT_MAX_SESSION_SECONDS: '28800',
    TENANT_DATA_MASTER_KEY: '4UGCENFbrJT31sr59CdZCCz+2sHOOS5eXXqBh3gEemU=',
    STORAGE_PUBLIC_BASE_URL: apiBaseAbsoluta.replace(/\/$/, ''),
    SITE_URL: apiBaseAbsoluta.replace(/\/backend\/?$/, ''),
  };
}
