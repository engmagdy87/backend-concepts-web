import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router'
import { Logo } from '@/components/Logo'
import { mainLinks, navLinkClass } from '@/components/nav'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'

type MobileMenuProps = {
  open: boolean
  onClose: () => void
}

/**
 * Slide-in menu for screens below lg, built on the native <dialog> element.
 * showModal() gives us for free: focus moves inside and stays there, Esc closes it,
 * the page behind can't be clicked or read by screen readers, and focus returns
 * to the menu button on close. We add: close on backdrop tap and on link click,
 * and page scroll lock (CSS in index.css).
 */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      aria-label="Menu"
      onClose={onClose}
      // A click on the dialog itself (not on its content) is a click on the backdrop
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-80 max-w-[85vw] bg-surface p-0 text-ink shadow-xl transition-transform duration-200 backdrop:bg-black/50 motion-reduce:transition-none starting:open:translate-x-full"
    >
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
          {mainLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={navLinkClass}
              onClick={onClose}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-4 border-t border-line pt-4">
          <NavLink to="/login" className={navLinkClass} onClick={onClose}>
            Log in
          </NavLink>
          <div className="space-y-2">
            <p className="px-3 text-sm text-muted">Theme</p>
            <div className="flex [&>div]:w-full">
              <ThemeSwitcher withLabels />
            </div>
          </div>
        </div>
      </div>
    </dialog>
  )
}
