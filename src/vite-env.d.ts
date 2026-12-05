/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPEN_LIBRARY_API_URL: string;
  readonly VITE_OPEN_LIBRARY_COVERS_URL: string;
  readonly VITE_API_MIN_INTERVAL_MS: string;
  readonly VITE_API_MAX_REQUESTS_PER_MINUTE: string;
  readonly VITE_API_DEBOUNCE_MS: string;
  readonly VITE_API_CACHE_TTL_MS: string;
  readonly VITE_BOOKS_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
