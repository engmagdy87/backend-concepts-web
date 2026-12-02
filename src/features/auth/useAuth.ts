import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import { clearSession, getRefreshToken, sessionStore, setSession } from '@/features/auth/session'

export function useIsLoggedIn() {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.isLoggedIn)
}

/** The logged-in user (GET /auth/me), or undefined when logged out */
export function useMe() {
  const isLoggedIn = useIsLoggedIn()
  const me = useQuery({
    queryKey: queryKeys.me,
    queryFn: () => unwrap(api.GET('/auth/me')),
    select: (response) => response.data,
    enabled: isLoggedIn,
    staleTime: 5 * 60_000,
  })
  return isLoggedIn ? me.data : undefined
}

export function useLogin() {
  return useMutation({
    mutationFn: (body: { email: string; password: string }) =>
      unwrap(api.POST('/auth/login', { body })),
    onSuccess: (response) => setSession(response.data),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return () => {
    const refreshToken = getRefreshToken()
    // Tell the server this device's refresh token is dead; don't wait for (or fail on) the answer
    if (refreshToken) void api.POST('/auth/logout', { body: { refreshToken } }).catch(() => {})
    clearSession()
    // Forget everything that belonged to this user
    queryClient.removeQueries({ queryKey: queryKeys.me })
    queryClient.removeQueries({ queryKey: queryKeys.cart })
    queryClient.removeQueries({ queryKey: queryKeys.orders })
  }
}
