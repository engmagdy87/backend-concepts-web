// The login session: who is logged in, kept outside React so the API client can read it too.
//
// - Access token (15 min, sent as `Authorization: Bearer …`): in memory only. Page scripts
//   can't find it in storage, and it's gone when the tab closes.
// - Refresh token (7 days, trades for a new pair): in localStorage, so a reload (or another
//   tab) can log in again without the password. Known trade-off: a script injected into the
//   page (XSS) could read it; the safer HttpOnly cookie needs a backend change ("later").
//
// The backend rotates refresh tokens: each one works once. Sending a used one again after
// 10 s looks like theft and logs out every device, so refreshes must never overlap — not in
// this tab (one shared promise) and not across tabs (a browser lock, see withRefreshLock).

import { API_URL } from '@/lib/config'

const REFRESH_KEY = 'nimble-refresh-token'

export type Tokens = { accessToken: string; refreshToken: string }

/** restoring: a saved refresh token is being traded in after a page load */
export type SessionStatus = 'restoring' | 'loggedIn' | 'loggedOut'

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_KEY)
  } catch {
    return null
  }
}

let accessToken: string | null = null
let status: SessionStatus = getRefreshToken() ? 'restoring' : 'loggedOut'
const listeners = new Set<() => void>()

function setState(nextToken: string | null, nextStatus: SessionStatus) {
  accessToken = nextToken
  status = nextStatus
  listeners.forEach((listener) => listener())
}

export function getAccessToken() {
  return accessToken
}

export function getStatus() {
  return status
}

/** After login, sign-up or a refresh: keep the new pair (the old refresh token is now used up) */
export function setSession(tokens: Tokens) {
  try {
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken)
  } catch {
    // Storage blocked: logged in for this tab only
  }
  setState(tokens.accessToken, 'loggedIn')
}

export function clearSession() {
  try {
    localStorage.removeItem(REFRESH_KEY)
  } catch {
    // nothing to remove
  }
  setState(null, 'loggedOut')
}

/** Run `task` while no other tab of this site is refreshing (Web Locks API; plain call if missing) */
function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.locks) {
    return navigator.locks.request('nimble-session-refresh', task)
  }
  return task()
}

async function tradeRefreshToken(): Promise<boolean> {
  // Read it now, inside the lock: another tab may have just rotated it
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    setState(null, 'loggedOut')
    return false
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
  } catch {
    // Offline or server down: we can't tell if the token is still good, so keep it for the
    // next try (a reload) and act logged out for now
    setState(null, 'loggedOut')
    return false
  }

  if (response.ok) {
    const body = (await response.json()) as { data: Tokens }
    setSession(body.data)
    return true
  }
  // 401: unknown, expired or already used → this login is over
  clearSession()
  return false
}

let inFlight: Promise<boolean> | null = null

/**
 * Get a new access token with the saved refresh token. Callers at the same moment share one
 * request. Resolves true when logged in again, false when the user must log in.
 */
export function refreshSession(): Promise<boolean> {
  inFlight ??= withRefreshLock(tradeRefreshToken).finally(() => {
    inFlight = null
  })
  return inFlight
}

// Page load with a saved refresh token: log back in quietly
if (status === 'restoring') void refreshSession()

// Another tab changed the session (same browser, same storage)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== REFRESH_KEY) return
    if (event.newValue === null) {
      // Logged out there → logged out here too
      setState(null, 'loggedOut')
    } else if (status === 'loggedOut') {
      // Logged in there → pick it up here (gets this tab its own access token)
      void refreshSession()
    }
    // Otherwise the other tab only rotated the refresh token: our access token still works,
    // and our next refresh reads the new refresh token from storage.
  })
}

// For React's useSyncExternalStore
export const sessionStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  getStatus,
}
