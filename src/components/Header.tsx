import { Menu, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { AccountLinks } from '@/components/AccountLinks'
import { Logo } from '@/components/Logo'
import { MainNavLink } from '@/components/MainNavLink'
import { MobileMenu } from '@/components/MobileMenu'
import { cartTotals, useCart } from '@/features/cart/useCart'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { adminLink, mainLinks } from '@/components/nav'
import { useIsAdmin } from '@/features/auth/useAuth'

export function Header() {
  // Items in the cart (sum of quantities); 0 when logged out
  const cart = useCart()
  const cartCount = cart.data ? cartTotals(cart.data).count : 0
  const [menuOpen, setMenuOpen] = useState(false)
  const isAdmin = useIsAdmin()

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="page-container flex h-16 items-center gap-2">
        <Link to="/" className="-ml-1 inline-flex min-h-11 items-center rounded-lg px-1">
          <Logo />
        </Link>

        {/* Desktop: links inline. Below lg they move into the menu. */}
        <nav aria-label="Main" className="ml-6 hidden gap-1 lg:flex">
          {mainLinks.map((link) => (
            <MainNavLink key={link.to} link={link} />
          ))}
          {isAdmin && <MainNavLink link={adminLink} />}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          {/* The wrapper decides visibility, so it can't clash with the link's own display class */}
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeSwitcher />
            <AccountLinks variant="header" />
          </div>

          <NavLink
            to="/cart"
            aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="relative inline-flex size-11 items-center justify-center rounded-lg text-primary hover:bg-page aria-[current=page]:bg-page"
          >
            <ShoppingCart className="size-6" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-semibold text-on-accent">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </NavLink>

          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg text-primary hover:bg-page lg:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  )
}
