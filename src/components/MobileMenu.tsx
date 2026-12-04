import { X } from 'lucide-react'
import { AccountLinks } from '@/components/AccountLinks'
import { Drawer } from '@/components/Drawer'
import { Logo } from '@/components/Logo'
import { MainNavLink } from '@/components/MainNavLink'
import type { NavItem } from '@/components/nav'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'

type MobileMenuProps = {
  open: boolean
  onClose: () => void
  /** The header decides: shop links (+ Admin for admins) or the dashboard's links */
  links: NavItem[]
  /** Admin dashboard: "View shop" joins the account items */
  inAdmin?: boolean
}

/** Slide-in menu for screens below lg (a right-side Drawer); every link tap closes it. */
export function MobileMenu({ open, onClose, links, inAdmin = false }: MobileMenuProps) {
  return (
    <Drawer open={open} onClose={onClose} label="Menu">
      <div className="flex h-full flex-col p-4">
        <div className="flex items-center justify-between">
          <Logo />
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg text-primary hover:bg-page"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main" className="mt-6 flex flex-col gap-1">
          {links.map((link) => (
            <MainNavLink key={link.to} link={link} onClick={onClose} />
          ))}
        </nav>

        <div className="mt-auto space-y-4 border-t border-line pt-4">
          <div className="flex flex-col gap-1">
            <AccountLinks variant="menu" onDone={onClose} inAdmin={inAdmin} />
          </div>
          <div className="space-y-2">
            <p className="px-3 text-sm text-muted">Theme</p>
            <div className="flex [&>div]:w-full">
              <ThemeSwitcher withLabels />
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  )
}
