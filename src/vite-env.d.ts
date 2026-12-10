/// <reference types="vite/client" />

declare module "node:module" {
  export function createRequire(filename: string | URL): (id: string) => unknown;
}

interface ImportMetaEnv {
  readonly VITE_YANDEX_CLIENT_ID?: string;
  readonly VITE_YANDEX_FUNCTION_URL?: string;
  readonly VITE_YANDEX_REDIRECT_URI?: string;
  readonly VITE_FEEDBACK_EMAIL?: string;
  readonly VITE_APP_COMMIT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
