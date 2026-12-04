import type { Client } from 'openapi-fetch'
import { api } from '@/api/client'
import { ApiError } from '@/api/errors'
import type { PageMeta } from '@/api/schema'

/**
 * Hand-written types for the admin users API, from server/docs/ADMIN-USERS-CONTRACT.md.
 * src/api/schema.d.ts (generated) doesn't know the new list options, POST or PATCH yet.
 * Once the backend ships them, run `yarn gen:api`, delete this block and use `api` directly.
 */
export type UserRole = 'customer' | 'admin'
export type AdminUser = {
  id: number
  email: string
  firstName: string
  lastName: string
  role: UserRole
  createdAt: string
}
export type UserSort = 'id' | 'email' | 'firstName' | 'lastName' | 'role' | 'createdAt'
export type AdminUserListQuery = {
  page?: number
  limit?: number
  search?: string
  role?: UserRole
  sort?: UserSort
  order?: 'asc' | 'desc'
}
export type CreateUserBody = {
  email: string
  password: string
  firstName: string
  lastName: string
  role?: UserRole
}
export type UpdateUserBody = {
  email: string
  firstName: string
  lastName: string
  password?: string
}

type Json<T> = { content: { 'application/json': T } }
type UsersPaths = {
  '/admin/users': {
    parameters: { query?: never; header?: never; path?: never; cookie?: never }
    get: {
      parameters: { query?: AdminUserListQuery; header?: never; path?: never; cookie?: never }
      requestBody?: never
      responses: { 200: Json<{ data: AdminUser[]; meta: PageMeta }> & { headers: never } }
    }
    post: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never }
      requestBody: Json<CreateUserBody>
      responses: { 201: Json<{ message: string; data: AdminUser }> & { headers: never } }
    }
  }
  '/admin/users/{id}': {
    parameters: { query?: never; header?: never; path?: never; cookie?: never }
    get: {
      parameters: { query?: never; header?: never; path: { id: number }; cookie?: never }
      requestBody?: never
      responses: { 200: Json<{ data: AdminUser }> & { headers: never } }
    }
    put: {
      parameters: { query?: never; header?: never; path: { id: number }; cookie?: never }
      requestBody: Json<UpdateUserBody>
      responses: { 200: Json<{ message: string; data: AdminUser }> & { headers: never } }
    }
    delete: {
      parameters: { query?: never; header?: never; path: { id: number }; cookie?: never }
      requestBody?: never
      responses: { 200: Json<{ message: string }> & { headers: never } }
    }
  }
  '/admin/users/{id}/role': {
    parameters: { query?: never; header?: never; path?: never; cookie?: never }
    patch: {
      parameters: { query?: never; header?: never; path: { id: number }; cookie?: never }
      requestBody: Json<{ role: UserRole }>
      responses: { 200: Json<{ message: string; data: AdminUser }> & { headers: never } }
    }
  }
}

/** The same client (same login token and refresh), typed with the contract above */
export const usersApi = api as unknown as Client<UsersPaths>

/** What to tell the admin for each error `code` (the contract's safety rules and more) */
const messages: Record<string, string> = {
  CANNOT_DELETE_SELF: "You can't delete your own account.",
  CANNOT_CHANGE_OWN_ROLE: "You can't change your own role. Ask another admin.",
  LAST_ADMIN_DELETE: "You can't delete the last admin: the shop would have nobody to run it.",
  LAST_ADMIN_DEMOTE: "You can't make the last admin a customer: the shop would have no admin.",
  EMAIL_IN_USE: 'Another account already uses this email.',
  USER_NOT_FOUND: 'This user no longer exists. The list will refresh.',
}

export function userErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return (error.code && messages[error.code]) || error.message
  return 'Something went wrong. Please try again.'
}
