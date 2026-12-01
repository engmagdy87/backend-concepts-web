import createClient from 'openapi-fetch'
import type { paths } from '@/api/schema'
import { API_URL } from '@/lib/config'

/**
 * The typed API client. Paths, query options, bodies and responses all come from
 * src/api/schema.d.ts (generated from the backend), so a wrong path or field is a type error.
 *
 *   const { data, error } = await api.GET('/shop/products', { params: { query: { page: 2 } } })
 *
 * In app code, wrap calls in `unwrap(...)` (src/api/errors.ts): it returns the data or throws
 * an ApiError, which is what TanStack Query expects.
 * Chapter 3 adds the login token here (an openapi-fetch middleware).
 */
export const api = createClient<paths>({ baseUrl: API_URL })
