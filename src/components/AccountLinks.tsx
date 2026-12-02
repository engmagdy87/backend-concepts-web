import { LogOut, UserRound } from 'lucide-react'
import { NavLink } from 'react-router'
import { navLinkClass } from '@/components/nav'
import { useIsLoggedIn, useLogout, useMe } from '@/features/auth/useAuth'

type AccountLinksProps = {
  /** Called after a link or button is used (the mobile menu closes itself) */
  onDone?: () => void
}

/** Logged out: "Log in". Logged in: the user's first name and "Log out". */
export function AccountLinks({ onDone }: AccountLinksProps) {
  const isLoggedIn = useIsLoggedIn()
  const me = useMe()
  const logout = useLogout()

  if (!isLoggedIn) {
    return (
      <NavLink to="/login" className={navLinkClass} onClick={onDone}>
        Log in
      </NavLink>
    )
  }

  return (
    <>
      <span className="inline-flex min-h-11 items-center gap-2 px-3 font-medium text-ink">
        <UserRound className="size-5 text-primary" aria-hidden="true" />
        {me ? `Hi, ${me.firstName}` : 'Logged in'}
      </span>
      <button
        type="button"
        onClick={() => {
          logout()
          onDone?.()
        }}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-medium text-ink transition-colors hover:bg-page"
      >
        <LogOut className="size-5" aria-hidden="true" />
        Log out
      </button>
    </>
  )
}
