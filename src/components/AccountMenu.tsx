import { ChevronDown, LogOut, MonitorSmartphone, Settings, Store, UserRound } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'

type AccountMenuProps = {
  name: string
  onLogout: () => void
  onLogoutEverywhere: () => void
  /** In the admin dashboard: a "View shop" item first, the way back to the storefront */
  showShopLink?: boolean
}

const itemClass =
  'flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left font-medium text-ink transition-colors hover:bg-page'

/**
 * Desktop account menu: a button that opens a small panel (disclosure pattern).
 * Closes on Esc (focus back on the button), on a click outside, and after choosing an item.
 */
export function AccountMenu({
  name,
  onLogout,
  onLogoutEverywhere,
  showShopLink = false,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const choose = (action: () => void) => () => {
    setOpen(false)
    action()
  }

  return (
    <div ref={wrapper} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-medium text-ink transition-colors hover:bg-page"
      >
        <UserRound className="size-5 text-primary" aria-hidden="true" />
        Hi, {name}
        <ChevronDown
          className={`size-4 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute right-0 z-40 mt-2 w-64 space-y-1 rounded-xl border border-line bg-surface p-2 shadow-lg"
        >
          {showShopLink && (
            <Link to="/" onClick={() => setOpen(false)} className={itemClass}>
              <Store className="size-5" aria-hidden="true" />
              View shop
            </Link>
          )}
          <Link to="/account" onClick={() => setOpen(false)} className={itemClass}>
            <Settings className="size-5" aria-hidden="true" />
            My account
          </Link>
          <button type="button" onClick={choose(onLogout)} className={itemClass}>
            <LogOut className="size-5" aria-hidden="true" />
            Log out
          </button>
          <button type="button" onClick={choose(onLogoutEverywhere)} className={itemClass}>
            <MonitorSmartphone className="size-5" aria-hidden="true" />
            Log out on all devices
          </button>
        </div>
      )}
    </div>
  )
}
