import { useMutation, useQueryClient } from '@tanstack/react-query'
import { accountApi, type UserResponse } from '@/api/accountTypes'
import { queryKeys } from '@/api/queryKeys'
import { setSession } from '@/features/auth/session'
import { useForgetUser } from '@/features/auth/useAuth'

/** Edit my name / email. The answer is the saved user: put it in the `me` cache (no refetch). */
export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: accountApi.updateProfile,
    onSuccess: (response) => {
      queryClient.setQueryData<UserResponse>(queryKeys.me, response)
    },
  })
}

/**
 * Change my password. The server logs out every device, then answers with a new pair for this
 * one: store it like a login, or the next request would fail.
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: accountApi.changePassword,
    onSuccess: (response) => setSession(response.data),
  })
}

/** Delete my account: the server revokes every token; here, forget the user and everything cached */
export function useDeleteAccount() {
  const forget = useForgetUser()
  return useMutation({
    mutationFn: accountApi.deleteAccount,
    onSuccess: () => forget(),
  })
}
