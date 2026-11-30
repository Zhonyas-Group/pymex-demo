/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_ENABLE_LOCAL_ADMIN?: string;
  readonly VITE_LOCAL_ADMIN_EMAIL?: string;
  readonly VITE_LOCAL_ADMIN_PASSWORD?: string;
  readonly VITE_LOCAL_ADMIN_NAME?: string;
  readonly VITE_SHOW_TEST_ACCOUNTS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
