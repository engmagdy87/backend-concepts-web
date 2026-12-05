import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import type { paths } from '@/api/schema'
import { queryKeys } from '@/api/queryKeys'
import { setSession } from '@/features/auth/session'
import { useForgetUser } from '@/features/auth/useAuth'

/** A request body type from the generated API schema */
type Body<P extends keyof paths, M extends keyof paths[P]> =
  NonNullable<paths[P][M] extends { requestBody?: infer B } ? B : never> extends {
    content: { 'application/json': infer J }
  }
    ? J
    : never

/** Edit my name / email. The answer is the saved user: put it in the `me` cache (no refetch). */
export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: Body<'/auth/me', 'patch'>) => unwrap(api.PATCH('/auth/me', { body })),
    onSuccess: (response) => {
      queryClient.setQueryData(queryKeys.me, response)
    },
  })
}

/**
 * Change my password. The server logs out every device, then answers with a new pair for this
 * one: store it like a login, or the next request would fail.
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: (body: Body<'/auth/change-password', 'post'>) =>
      unwrap(api.POST('/auth/change-password', { body })),
    onSuccess: (response) => setSession(response.data),
  })
}

/** Delete my account: the server revokes every token; here, forget the user and everything cached */
export function useDeleteAccount() {
  const forget = useForgetUser()
  return useMutation({
    mutationFn: (body: Body<'/auth/me', 'delete'>) => unwrap(api.DELETE('/auth/me', { body })),
    onSuccess: () => forget(),
  })
}
