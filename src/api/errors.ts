/**
 * One error type for every failed API call, so pages handle errors the same way.
 *
 * The backend answers errors as { message } or, for a bad body/query, { message, errors },
 * where `errors` lists what's wrong with each field. status 0 = the server couldn't be reached.
 */
export class ApiError extends Error {
  readonly status: number
  /** Per-field problems from a 400 "Invalid body" / "Invalid query", e.g. { price: ['…'] } */
  readonly fieldErrors: Record<string, string[]>
  /** Machine-readable reason some routes add, e.g. 'EMAIL_IN_USE' (read this, not the message) */
  readonly code: string | undefined

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string[]> = {},
    code?: string,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
    this.code = code
  }
}

/** Shown when the backend sends no message of its own */
const fallbackMessages: Record<number, string> = {
  0: "Can't reach the server. Check your connection and try again.",
  401: 'Please log in again.',
  403: "You don't have access to this.",
  404: 'Not found.',
  429: 'Too many tries. Please wait a moment and try again.',
}

function toApiError(status: number, body: unknown): ApiError {
  const data = (typeof body === 'object' && body !== null ? body : {}) as {
    message?: unknown
    errors?: unknown
    code?: unknown
  }
  const message =
    typeof data.message === 'string'
      ? data.message
      : (fallbackMessages[status] ?? 'Something went wrong. Please try again.')
  const fieldErrors =
    typeof data.errors === 'object' && data.errors !== null
      ? (data.errors as Record<string, string[]>)
      : {}
  return new ApiError(
    status,
    message,
    fieldErrors,
    typeof data.code === 'string' ? data.code : undefined,
  )
}

/**
 * Turn an openapi-fetch result into "the data, or throw an ApiError":
 *
 *   const page = await unwrap(api.GET('/shop/products'))
 */
export async function unwrap<T>(
  request: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  let result: Awaited<typeof request>
  try {
    result = await request
  } catch {
    // fetch itself failed: offline, server down, CORS blocked, DNS…
    throw toApiError(0, undefined)
  }
  if (!result.response.ok) throw toApiError(result.response.status, result.error)
  return result.data as T
}
