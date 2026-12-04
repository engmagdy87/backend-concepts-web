import { ChevronDown } from 'lucide-react'

type SortSelectProps<T extends string> = {
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}

/**
 * A native <select>: keyboard, screen readers and the phone's own picker work without extra
 * code. Shared by the shop and the admin list, each with its own options.
 */
export function SortSelect<T extends string>({ value, options, onChange }: SortSelectProps<T>) {
  return (
    <label className="flex items-center gap-2 text-sm">
      {/* Hidden on phones to fit one row; screen readers still read it */}
      <span className="sr-only text-muted sm:not-sr-only">Sort by</span>
      <span className="relative">
        {/* name: the browser can match it to the page's form data (and stops warning) */}
        <select
          name="sort"
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className="min-h-11 appearance-none rounded-lg border border-muted bg-surface py-2 pr-9 pl-3 font-medium text-ink"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </span>
    </label>
  )
}
