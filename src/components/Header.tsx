import { Menu, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { AccountLinks } from '@/components/AccountLinks'
import { Logo } from '@/components/Logo'
import { MainNavLink } from '@/components/MainNavLink'
import { MobileMenu } from '@/components/MobileMenu'
import { adminLink, adminLinks, mainLinks } from '@/components/nav'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { useIsAdmin } from '@/features/auth/useAuth'
import { cartTotals, useCart } from '@/features/cart/useCart'

type HeaderProps = {
  /** shop: Shop / My orders / cart. admin: the dashboard's own links and a way back to the shop */
  area?: 'shop' | 'admin'
}

const iconButton =
  'relative inline-flex size-11 items-center justify-center rounded-lg text-primary hover:bg-page'

export function Header({ area = 'shop' }: HeaderProps) {
  // Items in the cart (sum of quantities); 0 when logged out
  const cart = useCart()
  const cartCount = cart.data ? cartTotals(cart.data).count : 0
  const [menuOpen, setMenuOpen] = useState(false)
  const isAdmin = useIsAdmin()
  const inAdmin = area === 'admin'

  const links = inAdmin ? adminLinks : isAdmin ? [...mainLinks, adminLink] : mainLinks

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="page-container flex h-16 items-center gap-2">
        <Link
          to={inAdmin ? '/admin' : '/'}
          className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-lg px-1"
        >
          <Logo />
          {inAdmin && (
            <span className="rounded-md bg-accent px-2 py-0.5 text-sm font-semibold text-on-accent">
              Admin
            </span>
          )}
        </Link>

        {/* Desktop: links inline. Below lg they move into the menu. */}
        <nav aria-label="Main" className="ml-6 hidden gap-1 lg:flex">
          {links.map((link) => (
            <MainNavLink key={link.to} link={link} />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          {/* The wrapper decides visibility, so it can't clash with the link's own display class */}
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeSwitcher />
            <AccountLinks variant="header" inAdmin={inAdmin} />
          </div>

          {!inAdmin && (
            <NavLink
              to="/cart"
              aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
              className={`${iconButton} aria-[current=page]:bg-page`}
            >
              <ShoppingCart className="size-6" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-semibold text-on-accent">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </NavLink>
          )}

          <button
            type="button"
            className={`${iconButton} lg:hidden`}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={links}
        inAdmin={inAdmin}
      />
    </header>
  )
}
