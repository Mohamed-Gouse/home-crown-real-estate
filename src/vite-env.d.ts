/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_WOW_SECRET_KEY?: string
  readonly VITE_REMAPP_BASE_URL?: string
  readonly VITE_REMAPP_TOKEN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
