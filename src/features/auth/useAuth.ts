import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { api } from '@/api/client'
import { ApiError, unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import { clearSession, getRefreshToken, sessionStore, setSession } from '@/features/auth/session'

/** 'restoring' (checking a saved login after a page load), 'loggedIn' or 'loggedOut' */
export function useSessionStatus() {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.getStatus)
}

export function useIsLoggedIn() {
  return useSessionStatus() === 'loggedIn'
}

/** The logged-in user (GET /auth/me), or undefined when logged out */
export function useMe() {
  const isLoggedIn = useIsLoggedIn()
  const me = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      try {
        return await unwrap(api.GET('/auth/me'))
      } catch (error) {
        // The account was deleted while we were logged in: end the session
        if (error instanceof ApiError && error.status === 404) clearSession()
        throw error
      }
    },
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
