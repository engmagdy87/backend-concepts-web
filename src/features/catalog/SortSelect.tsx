import { ChevronDown } from 'lucide-react'
import { sortOptions, type SortOption } from '@/features/catalog/catalogParams'

type SortSelectProps = {
  value: SortOption
  onChange: (value: SortOption) => void
}

/** A native <select>: keyboard, screen readers and the phone's own picker work without extra code */
export function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <label className="flex items-center gap-2 text-sm">
      {/* Hidden on phones to fit one row; screen readers still read it */}
      <span className="sr-only text-muted sm:not-sr-only">Sort by</span>
      <span className="relative">
        {/* name: the browser can match it to the page's form data (and stops warning) */}
        <select
          name="sort"
          value={value}
          onChange={(event) => onChange(event.target.value as SortOption)}
          className="min-h-11 appearance-none rounded-lg border border-muted bg-surface py-2 pr-9 pl-3 font-medium text-ink"
        >
          {sortOptions.map((option) => (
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
