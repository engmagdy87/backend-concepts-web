import createClient from 'openapi-fetch'
import type { paths } from '@/api/schema'
import { getAccessToken } from '@/features/auth/session'
import { API_URL } from '@/lib/config'

/**
 * The typed API client. Paths, query options, bodies and responses all come from
 * src/api/schema.d.ts (generated from the backend), so a wrong path or field is a type error.
 *
 *   const { data, error } = await api.GET('/shop/products', { params: { query: { page: 2 } } })
 *
 * In app code, wrap calls in `unwrap(...)` (src/api/errors.ts): it returns the data or throws
 * an ApiError, which is what TanStack Query expects.
 */
export const api = createClient<paths>({ baseUrl: API_URL })

/**
 * Endpoints that need a logged-in user (from the backend's API docs). Only these get the
 * access token: public ones (shop, health, login, sign-up, refresh) go without it, because an
 * Authorization header makes the browser send an extra CORS "preflight" request first, stops
 * shared caches from storing the answer, and a token shouldn't go where it isn't needed.
 * A protected endpoint missing here fails loudly with 401, so it's easy to notice.
 */
function needsLogin(path: string, method: string): boolean {
  return (
    path === '/auth/me' ||
    path === '/auth/logout-all' ||
    path.startsWith('/cart') ||
    path.startsWith('/orders') ||
    path.startsWith('/admin') ||
    (path === '/checkout' && method === 'POST')
  )
}

api.use({
  onRequest({ request, schemaPath }) {
    const token = getAccessToken()
    if (token && needsLogin(schemaPath, request.method)) {
      request.headers.set('Authorization', `Bearer ${token}`)
    }
    return request
  },
})
