// A tiny message store for short notices ("Order #12 is paid"), shown by <Toaster />.
// Outside React, so any code can call showToast (a socket handler, not only components).

export type Toast = {
  id: number
  title: string
  text?: string
  /** success (default): green check; error: red warning; info: neutral */
  tone?: 'success' | 'error' | 'info'
  link?: { to: string; label: string }
  /** A button, e.g. "Undo": runs onClick and closes the message */
  action?: { label: string; onClick: () => void }
}

let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

export function showToast(toast: Omit<Toast, 'id'>) {
  // At most 3 on screen: the oldest goes first
  toasts = [...toasts, { ...toast, id: nextId++ }].slice(-3)
  emit()
}

export function dismissToast(id: number) {
  toasts = toasts.filter((toast) => toast.id !== id)
  emit()
}

export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  getToasts: () => toasts,
}
