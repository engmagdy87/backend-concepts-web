import { TriangleAlert } from 'lucide-react'

type ErrorStateProps = {
  message: string
  onRetry?: () => void
}

/** A failed request: the message from ApiError and a way to try again. */
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border border-line bg-surface p-8 text-center"
    >
      <TriangleAlert className="size-10 text-danger" aria-hidden="true" />
      <p className="text-ink">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-11 rounded-lg bg-primary px-5 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
        >
          Try again
        </button>
      )}
    </div>
  )
}
