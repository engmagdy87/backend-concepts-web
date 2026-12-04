import { Outlet } from 'react-router'
import { ErrorState } from '@/components/ErrorState'
import { useMeQuery } from '@/features/auth/useAuth'
import { AdminOnlyPage } from '@/pages/AdminOnlyPage'

/**
 * Route guard for admin pages. Sits inside RequireAuth, so the user is logged in here.
 * - Role not known yet (GET /auth/me loading) → wait, don't flash "Admins only" at an admin.
 * - Not an admin → the "Admins only" page (not a redirect: the address stays, the reason shows).
 * This only decides what to draw. The server checks the role on every /admin request (403).
 */
export function RequireAdmin() {
  const me = useMeQuery()

  if (me.isPending) {
    return (
      <p className="sr-only" role="status">
        Checking your account…
      </p>
    )
  }
  if (me.isError) {
    return <ErrorState message={me.error.message} onRetry={() => void me.refetch()} />
  }
  if (me.data.role !== 'admin') return <AdminOnlyPage />
  return <Outlet />
}
