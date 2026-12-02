import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import type { PageMeta } from '@/api/schema'

/** Page numbers to show: first, last, and the current page ± 1, with gaps as null. */
function pageList(current: number, last: number): (number | null)[] {
  const pages = new Set([1, last, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b)
  const result: (number | null)[] = []
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) result.push(null)
    result.push(page)
  })
  return result
}

const linkBase =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 font-medium transition-colors'

/**
 * Page links that keep every other option in the address (sort, filters, search):
 * phones get Previous / "Page 2 of 14" / Next, wider screens also get page numbers.
 */
export function Pagination({ meta }: { meta: PageMeta }) {
  const [searchParams] = useSearchParams()
  if (meta.lastPage <= 1) return null

  const hrefFor = (page: number) => {
    const next = new URLSearchParams(searchParams)
    if (page === 1) next.delete('page')
    else next.set('page', String(page))
    const query = next.toString()
    return query ? `?${query}` : '?'
  }

  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-2 sm:justify-center">
      {meta.previousPage ? (
        <Link
          to={hrefFor(meta.previousPage)}
          className={`${linkBase} text-primary hover:bg-surface`}
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span className={`${linkBase} text-muted opacity-50`} aria-hidden="true">
          <ChevronLeft className="size-5" />
          Previous
        </span>
      )}

      <p className="text-sm text-muted sm:hidden">
        Page {meta.currentPage} of {meta.lastPage}
      </p>

      <ul className="hidden items-center gap-1 sm:flex">
        {pageList(meta.currentPage, meta.lastPage).map((page, i) =>
          page === null ? (
            <li key={`gap-${i}`} className="px-1 text-muted" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={page}>
              <Link
                to={hrefFor(page)}
                aria-label={`Page ${page}`}
                aria-current={page === meta.currentPage ? 'page' : undefined}
                className={`${linkBase} ${
                  page === meta.currentPage
                    ? 'bg-primary text-on-primary'
                    : 'text-ink hover:bg-surface'
                }`}
              >
                {page}
              </Link>
            </li>
          ),
        )}
      </ul>

      {meta.nextPage ? (
        <Link to={hrefFor(meta.nextPage)} className={`${linkBase} text-primary hover:bg-surface`}>
          Next
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      ) : (
        <span className={`${linkBase} text-muted opacity-50`} aria-hidden="true">
          Next
          <ChevronRight className="size-5" />
        </span>
      )}
    </nav>
  )
}
