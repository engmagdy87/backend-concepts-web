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

/** The GET /auth/me query itself, for screens that must wait for it (e.g. the admin guard) */
export function useMeQuery() {
  const isLoggedIn = useIsLoggedIn()
  return useQuery({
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
}

/** The logged-in user (GET /auth/me), or undefined when logged out */
export function useMe() {
  const isLoggedIn = useIsLoggedIn()
  const me = useMeQuery()
  return isLoggedIn ? me.data : undefined
}

/**
 * Show admin-only things (the Admin link)? Only a hint for the screen: the server checks the
 * role on every /admin request and answers 403, which is the real protection.
 */
export function useIsAdmin() {
  return useMe()?.role === 'admin'
}

export function useLogin() {
  return useMutation({
    mutationFn: (body: { email: string; password: string }) =>
      unwrap(api.POST('/auth/login', { body })),
    onSuccess: (response) => setSession(response.data),
  })
}

/** Sign-up worked but the automatic login didn't: the user should log in by hand */
export class AccountCreatedError extends Error {
  constructor() {
    super('Your account was created. Please log in.')
    this.name = 'AccountCreatedError'
  }
}

export type SignupBody = { email: string; password: string; firstName: string; lastName: string }

/**
 * Create an account, then log in with the same email and password (sign-up answers with the
 * new user, not with tokens).
 */
export function useSignup() {
  return useMutation({
    mutationFn: async (body: SignupBody) => {
      await unwrap(api.POST('/auth/signup', { body }))
      try {
        const login = await unwrap(
          api.POST('/auth/login', { body: { email: body.email, password: body.password } }),
        )
        return login.data
      } catch {
        // Rare: the account exists now, only the automatic login failed (e.g. network)
        throw new AccountCreatedError()
      }
    },
    onSuccess: (tokens) => setSession(tokens),
  })
}

/** Forget the session in this browser and drop every cached query that belonged to the user */
export function useForgetUser() {
  const queryClient = useQueryClient()
  return () => {
    clearSession()
    queryClient.removeQueries({ queryKey: queryKeys.me })
    queryClient.removeQueries({ queryKey: queryKeys.cart })
    queryClient.removeQueries({ queryKey: queryKeys.orders })
    // Admin data must not stay in memory for the next person on this browser
    queryClient.removeQueries({ queryKey: queryKeys.products.admin })
    queryClient.removeQueries({ queryKey: queryKeys.admin })
  }
}

/** Log out on this device */
export function useLogout() {
  const forget = useForgetUser()
  return () => {
    const refreshToken = getRefreshToken()
    // Tell the server this device's refresh token is dead; don't wait for (or fail on) the answer
    if (refreshToken) void api.POST('/auth/logout', { body: { refreshToken } }).catch(() => {})
    forget()
  }
}

/**
 * Log out on every device (e.g. a lost phone): the server revokes all of this user's refresh
 * tokens. Other devices keep working until their 15-minute access token runs out, then they
 * can't refresh and are logged out.
 */
export function useLogoutEverywhere() {
  const forget = useForgetUser()
  return useMutation({
    mutationFn: () => unwrap(api.POST('/auth/logout-all')),
    onSettled: () => forget(),
  })
}
