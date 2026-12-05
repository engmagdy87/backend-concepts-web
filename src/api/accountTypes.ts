// Hand-written types for the Chapter 10 endpoints (server/docs/MY-ACCOUNT-CONTRACT.md).
// The generated src/api/schema.d.ts doesn't have them yet.
// TODO: replace this file with `yarn gen:api` after the backend is deployed, then use the
// typed `api` client directly and delete `accountApi` below.

import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import type { Order, PageMeta, User } from '@/api/schema'
import type { Tokens } from '@/features/auth/session'

export type { Order, PageMeta, User }

/** PATCH /auth/me: at least one field; `currentPassword` is needed only when the email changes */
export type UpdateProfileBody = {
  firstName?: string
  lastName?: string
  email?: string
  currentPassword?: string
}
export type ChangePasswordBody = { currentPassword: string; newPassword: string }
export type DeleteAccountBody = { currentPassword: string }
/** GET /orders now answers { data, meta } (page >= 1, limit 1-50) */
export type OrderListQuery = { page: number; limit: number }

export type UserResponse = { message: string; data: User }
export type TokensResponse = { message: string; data: Tokens }
export type OrderListResponse = { data: Order[]; meta: PageMeta }
export type OrderResponse = { data: Order }

type Init = {
  params?: { path?: Record<string, number>; query?: Record<string, number> }
  body?: unknown
}
type Result = Promise<{ data?: unknown; error?: unknown; response: Response }>
type LooseClient = {
  GET(path: string, init?: Init): Result
  PATCH(path: string, init?: Init): Result
  POST(path: string, init?: Init): Result
  DELETE(path: string, init?: Init): Result
}

// The typed client doesn't know these paths yet, so it is cast once, here
const loose = api as unknown as LooseClient

function call<T>(request: Result): Promise<T> {
  return unwrap(request as Promise<{ data?: T; error?: unknown; response: Response }>)
}

export const accountApi = {
  updateProfile: (body: UpdateProfileBody) => call<UserResponse>(loose.PATCH('/auth/me', { body })),
  changePassword: (body: ChangePasswordBody) =>
    call<TokensResponse>(loose.POST('/auth/change-password', { body })),
  deleteAccount: (body: DeleteAccountBody) =>
    call<{ message: string }>(loose.DELETE('/auth/me', { body })),
  orders: (query: OrderListQuery) =>
    call<OrderListResponse>(loose.GET('/orders', { params: { query } })),
  order: (id: number) =>
    call<OrderResponse>(loose.GET('/orders/{id}', { params: { path: { id } } })),
}
