import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { dismissToast, toastStore, type Toast } from '@/components/toast'

const SHOW_FOR_MS = 8000

const icons = {
  success: <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />,
  error: <TriangleAlert className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" />,
  info: <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />,
}

/**
 * Short notices in the top right, under the header. The list is a polite live region that
 * is always in the page, so screen readers announce new messages without moving focus.
 */
export function Toaster() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getToasts)
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-20 z-40 flex flex-col items-end gap-3 sm:left-auto sm:w-96"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

function ToastCard({ toast }: { toast: Toast }) {
  // The timer stops while the pointer or keyboard focus is on the card, so it never
  // disappears while someone is reading it or about to click its link
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const timer = setTimeout(() => dismissToast(toast.id), SHOW_FOR_MS)
    return () => clearTimeout(timer)
  }, [paused, toast.id])

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="toast-in pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-lg"
    >
      {icons[toast.tone ?? 'success']}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{toast.title}</p>
        {toast.text && <p className="text-sm text-muted">{toast.text}</p>}
        {toast.link && (
          <Link
            to={toast.link.to}
            onClick={() => dismissToast(toast.id)}
            className="mt-1 inline-block text-sm font-semibold text-primary underline underline-offset-2 hover:no-underline"
          >
            {toast.link.label}
          </Link>
        )}
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action?.onClick()
              dismissToast(toast.id)
            }}
            className="-ml-2 inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-primary underline underline-offset-2 hover:no-underline"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Close message"
        className="-m-2 grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:text-ink"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  )
}
