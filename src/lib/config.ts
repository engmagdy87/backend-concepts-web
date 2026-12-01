// App settings, read once from Vite's env (.env.development or .env.production).

function readApiUrl(): string {
  const value = import.meta.env.VITE_API_URL
  if (!value) {
    // Fail fast with a clear message instead of calling `undefined/shop/products` later
    throw new Error('VITE_API_URL is missing. Set it in .env.development / .env.production')
  }
  try {
    new URL(value)
  } catch {
    throw new Error(`VITE_API_URL is not a valid URL: ${value}`)
  }
  return value.replace(/\/+$/, '') // no trailing slash, so `${API_URL}/shop/products` is clean
}

/** Base URL of the backend-concepts API, e.g. http://localhost:3040 */
export const API_URL = readApiUrl()
