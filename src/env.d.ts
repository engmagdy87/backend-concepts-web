/// <reference types="vite/client" />

// Types for the variables in .env.development / .env.production
interface ImportMetaEnv {
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
