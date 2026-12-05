import { ApiError } from '@/api/errors'
import type { paths, User } from '@/api/schema'

/** Admin users types, taken from the generated API schema (`yarn gen:api`) */
export type AdminUser = User
export type UserRole = User['role']
export type AdminUserListQuery = NonNullable<paths['/admin/users']['get']['parameters']['query']>
export type UserSort = NonNullable<AdminUserListQuery['sort']>
export type CreateUserBody = NonNullable<
  paths['/admin/users']['post']['requestBody']
>['content']['application/json']
export type UpdateUserBody = NonNullable<
  paths['/admin/users/{id}']['put']['requestBody']
>['content']['application/json']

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
