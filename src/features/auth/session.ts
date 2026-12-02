// The login session: who is logged in, kept outside React so the API client can read it too.
//
// - Access token (15 min, sent as `Authorization: Bearer …`): in memory only. Page scripts
//   can't find it in storage, and it's gone when the tab closes.
// - Refresh token (7 days, trades for new tokens): in localStorage, so you stay logged in
//   after a reload. Known trade-off: a script injected into the page (XSS) could read it;
//   the safer HttpOnly cookie needs a backend change ("later" in docs/PLAN.md).

const REFRESH_KEY = 'nimble-refresh-token'

export type Tokens = { accessToken: string; refreshToken: string }

let accessToken: string | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

export function getAccessToken() {
  return accessToken
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_KEY)
  } catch {
    return null
  }
}

/** After login, sign-up or a refresh: keep the new pair (the old refresh token is now used up) */
export function setSession(tokens: Tokens) {
  accessToken = tokens.accessToken
  try {
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken)
  } catch {
    // Storage blocked: logged in for this tab only
  }
  notify()
}

export function clearSession() {
  accessToken = null
  try {
    localStorage.removeItem(REFRESH_KEY)
  } catch {
    // nothing to remove
  }
  notify()
}

// For React's useSyncExternalStore: is someone logged in right now?
export const sessionStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  isLoggedIn: () => accessToken !== null,
}
