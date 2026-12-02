import type { ReactNode } from 'react'
import { fieldErrorClass, labelClass } from '@/components/form'

/** What the input needs so screen readers connect it to its label, hint and error */
export type FieldProps = {
  id: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

type FormFieldProps = {
  id: string
  label: string
  /** Shown under the field until there's an error, e.g. "8 to 72 characters" */
  hint?: string
  error?: string
  children: (field: FieldProps) => ReactNode
}

/** Label + input + hint or error, wired up for screen readers in one place */
export function FormField({ id, label, hint, error, children }: FormFieldProps) {
  const noteId = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className="space-y-1">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': noteId })}
      {error ? (
        <p id={noteId} className={fieldErrorClass}>
          {error}
        </p>
      ) : (
        hint && (
          <p id={noteId} className="text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
