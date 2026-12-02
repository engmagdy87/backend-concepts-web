import { useEffect, useRef, type ReactNode } from 'react'

type DrawerProps = {
  open: boolean
  onClose: () => void
  /** Name read by screen readers, e.g. "Menu", "Filters" */
  label: string
  /** right: side panel (menu); bottom: sheet from the bottom (filters on phones) */
  side?: 'right' | 'bottom'
  children: ReactNode
}

const sides = {
  right:
    'inset-y-0 right-0 left-auto h-dvh max-h-none w-80 max-w-[85vw] starting:open:translate-x-full',
  bottom:
    'inset-x-0 top-auto bottom-0 max-h-[85dvh] w-full max-w-none rounded-t-2xl starting:open:translate-y-full',
}

/**
 * A panel on the native <dialog> element. showModal() gives us for free: focus moves inside
 * and stays there, Esc closes it, the page behind can't be clicked or read by screen readers,
 * and focus returns to the button that opened it. We add: close on a backdrop tap, the slide-in
 * animation, and page scroll lock (CSS in index.css).
 */
export function Drawer({ open, onClose, label, side = 'right', children }: DrawerProps) {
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
      aria-label={label}
      onClose={onClose}
      // A click on the dialog itself (not on its content) is a click on the backdrop
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={`fixed m-0 bg-surface p-0 text-ink shadow-xl transition-transform duration-200 backdrop:bg-black/50 motion-reduce:transition-none ${sides[side]}`}
    >
      {children}
    </dialog>
  )
}
