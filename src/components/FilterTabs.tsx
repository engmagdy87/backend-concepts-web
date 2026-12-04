type FilterTabsProps<T extends string> = {
  /** Read by screen readers as the group's name, e.g. "Show" */
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}

/** A few choices side by side (All / Published / Drafts): toggle buttons, the chosen one pressed */
export function FilterTabs<T extends string>({
  label,
  value,
  options,
  onChange,
}: FilterTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-lg border border-line bg-surface p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-11 rounded-md px-3 font-medium transition-colors ${
            value === option.value ? 'bg-primary text-on-primary' : 'text-ink hover:bg-page'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
