import type { ReactNode } from 'react'

/** A form-level message (not tied to one field), read out by screen readers when it appears */
export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-danger px-3 py-2 text-sm font-medium text-danger"
    >
      {children}
    </div>
  )
}
