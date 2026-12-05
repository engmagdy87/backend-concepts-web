import { ApiError } from '@/api/errors'

/** What to tell the user for each error `code` of the account endpoints */
const messages: Record<string, string> = {
  WRONG_PASSWORD: 'That password is not right.',
  CURRENT_PASSWORD_REQUIRED: 'Enter your current password to change your email.',
  SAME_PASSWORD: 'Choose a new password that is different from the current one.',
  EMAIL_IN_USE: 'Another account already uses this email.',
  LAST_ADMIN_DELETE:
    "You're the only admin, so your account can't be deleted. Make someone else an admin first.",
  TOO_MANY_ATTEMPTS: 'Too many wrong tries. Please wait about 15 minutes and try again.',
  USER_NOT_FOUND: 'This account no longer exists. Please log in again.',
}

export function accountErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return (error.code && messages[error.code]) || error.message
  return 'Something went wrong. Please try again.'
}

export function errorCode(error: unknown): string | undefined {
  return error instanceof ApiError ? error.code : undefined
}
