import { LogOut, MonitorSmartphone, Settings, Store, UserRound } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { AccountMenu } from '@/components/AccountMenu'
import { navLinkClass } from '@/components/nav'
import { useLogout, useLogoutEverywhere, useMe, useSessionStatus } from '@/features/auth/useAuth'

type AccountLinksProps = {
  /** header: a dropdown menu (desktop); menu: plain buttons in the mobile menu */
  variant: 'header' | 'menu'
  /** Called after a link or button is used (the mobile menu closes itself) */
  onDone?: () => void
  /** In the admin dashboard: add "View shop" (the way back to the storefront) */
  inAdmin?: boolean
}

const itemClass =
  'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-medium text-ink transition-colors hover:bg-page'

/** Logged out: "Log in". Logged in: the user's name, "Log out" and "Log out on all devices". */
export function AccountLinks({ variant, onDone, inAdmin = false }: AccountLinksProps) {
  const status = useSessionStatus()
  const me = useMe()
  const logout = useLogout()
  const logoutEverywhere = useLogoutEverywhere()

  // On a page that needs login, RequireAuth then moves the user to the shop
  const doLogout = () => {
    logout()
    onDone?.()
  }
  const doLogoutEverywhere = () => {
    logoutEverywhere.mutate()
    onDone?.()
  }

  // Checking a saved login after a page load: a quiet placeholder, not a "Log in" that flips
  if (status === 'restoring') {
    return <span className="skeleton inline-block h-6 w-24 rounded" aria-hidden="true" />
  }

  if (status === 'loggedOut') {
    return (
      <NavLink to="/login" className={navLinkClass} onClick={onDone}>
        Log in
      </NavLink>
    )
  }

  const name = me?.firstName ?? 'there'

  if (variant === 'header') {
    return (
      <AccountMenu
        name={name}
        onLogout={doLogout}
        onLogoutEverywhere={doLogoutEverywhere}
        showShopLink={inAdmin}
      />
    )
  }

  return (
    <>
      <span className="inline-flex min-h-11 items-center gap-2 px-3 font-medium text-ink">
        <UserRound className="size-5 text-primary" aria-hidden="true" />
        Hi, {name}
      </span>
      {inAdmin && (
        <Link to="/" onClick={onDone} className={itemClass}>
          <Store className="size-5" aria-hidden="true" />
          View shop
        </Link>
      )}
      <Link to="/account" onClick={onDone} className={itemClass}>
        <Settings className="size-5" aria-hidden="true" />
        My account
      </Link>
      <button type="button" onClick={doLogout} className={itemClass}>
        <LogOut className="size-5" aria-hidden="true" />
        Log out
      </button>
      <button type="button" onClick={doLogoutEverywhere} className={itemClass}>
        <MonitorSmartphone className="size-5" aria-hidden="true" />
        Log out on all devices
      </button>
    </>
  )
}
