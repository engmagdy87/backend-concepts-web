import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { SEARCH_MAX_LENGTH } from '@/features/catalog/catalogParams'

type SearchBoxProps = {
  /** The search in the address (?q=) */
  value: string
  /** Called ~300 ms after typing stops, at once on Enter, and with '' on clear */
  onSearch: (value: string, options: { replace: boolean }) => void
  /** Label and placeholder; the shop and admin products use the default */
  label?: string
}

const DEBOUNCE_MS = 300

/**
 * Search as you type, but wait until typing pauses (debounce): "phone" sends one request,
 * not five. Debounced searches replace the history entry; Enter and Clear add one.
 */
export function SearchBox({ value, onSearch, label = 'Search products' }: SearchBoxProps) {
  const [text, setText] = useState(value)
  const input = useRef<HTMLInputElement>(null)
  // The last value we sent (or got from the address), so we don't search the same text twice
  const sent = useRef(value)
  // Always call the newest onSearch, without restarting the timer when the parent re-renders
  const onSearchRef = useRef(onSearch)
  useEffect(() => {
    onSearchRef.current = onSearch
  })

  // The address changed from outside (Back button, "Clear filters", a link): show it
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value
      setText(value)
    }
  }, [value])

  // Debounce: search when typing has paused
  useEffect(() => {
    const trimmed = text.trim()
    if (trimmed === sent.current) return
    const timer = setTimeout(() => {
      sent.current = trimmed
      onSearchRef.current(trimmed, { replace: true })
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [text])

  function submit(event: FormEvent) {
    event.preventDefault()
    const trimmed = text.trim()
    if (trimmed === sent.current) return
    sent.current = trimmed
    onSearch(trimmed, { replace: false })
  }

  function clear() {
    setText('')
    sent.current = ''
    onSearch('', { replace: false })
    input.current?.focus()
  }

  return (
    <form role="search" onSubmit={submit} className="relative w-full sm:max-w-md">
      <label htmlFor="product-search" className="sr-only">
        {label}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        ref={input}
        id="product-search"
        type="search"
        enterKeyHint="search"
        placeholder={label}
        autoComplete="off"
        maxLength={SEARCH_MAX_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="min-h-11 w-full rounded-lg border border-muted bg-surface py-2 pr-11 pl-10 text-ink placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      )}
    </form>
  )
}
