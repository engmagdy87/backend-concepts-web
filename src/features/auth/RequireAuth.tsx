import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useSessionStatus } from '@/features/auth/useAuth'

/**
 * Route guard for pages that need a logged-in user.
 * - Arrived logged out → the login page, which comes back here afterwards.
 * - Logged out while on the page (here or in another tab) → the shop: the user chose to leave.
 * - A saved login is still being restored → wait, don't send a logged-in user to /login.
 */
export function RequireAuth() {
  const status = useSessionStatus()
  const location = useLocation()
  // Remember that this visit was logged in (React's "adjust state while rendering" pattern)
  const [wasLoggedIn, setWasLoggedIn] = useState(false)
  if (status === 'loggedIn' && !wasLoggedIn) setWasLoggedIn(true)

  if (status === 'restoring') {
    return (
      <p className="sr-only" role="status">
        Checking your login…
      </p>
    )
  }
  if (status === 'loggedOut') {
    if (wasLoggedIn) return <Navigate to="/" replace />
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}
