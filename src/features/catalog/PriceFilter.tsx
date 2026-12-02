import { useId, useState, type FormEvent } from 'react'

type PriceFilterProps = {
  minPrice?: number
  maxPrice?: number
  onApply: (range: { minPrice?: number; maxPrice?: number }) => void
}

const inputClass =
  'min-h-11 w-full rounded-lg border border-muted bg-surface px-3 text-ink placeholder:text-muted'

/**
 * Min / max price. Applied on "Apply" (or Enter), not on every keystroke, so typing "150"
 * doesn't load the list for "1" and "15" first.
 */
export function PriceFilter({ minPrice, maxPrice, onApply }: PriceFilterProps) {
  const id = useId()
  const [min, setMin] = useState(minPrice?.toString() ?? '')
  const [max, setMax] = useState(maxPrice?.toString() ?? '')
  const [error, setError] = useState<string | null>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    const from = min.trim() === '' ? undefined : Number(min)
    const to = max.trim() === '' ? undefined : Number(max)
    if ((from !== undefined && from < 0) || (to !== undefined && to < 0)) {
      setError('Prices can’t be negative.')
      return
    }
    if (from !== undefined && to !== undefined && to < from) {
      setError('The max price must be at least the min price.')
      return
    }
    setError(null)
    onApply({ minPrice: from, maxPrice: to })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <fieldset className="space-y-3">
        <legend className="mb-2 font-semibold text-primary">Price (USD)</legend>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor={`${id}-min`} className="text-sm text-muted">
              Min
            </label>
            <input
              id={`${id}-min`}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="0"
              value={min}
              onChange={(event) => setMin(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor={`${id}-max`} className="text-sm text-muted">
              Max
            </label>
            <input
              id={`${id}-max`}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="Any"
              value={max}
              onChange={(event) => setMax(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              className={inputClass}
            />
          </div>
        </div>
      </fieldset>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="min-h-11 w-full rounded-lg bg-primary px-4 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
      >
        Apply
      </button>
    </form>
  )
}
