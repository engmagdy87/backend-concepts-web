import { SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Drawer } from '@/components/Drawer'
import { ErrorState } from '@/components/ErrorState'
import { Pagination } from '@/components/Pagination'
import { SortSelect } from '@/components/SortSelect'
import { sortOptions, toProductQuery, useCatalogParams } from '@/features/catalog/catalogParams'
import { PriceFilter } from '@/features/catalog/PriceFilter'
import { ProductCard, ProductCardSkeleton } from '@/features/catalog/ProductCard'
import { SearchBox } from '@/features/catalog/SearchBox'
import { useProducts } from '@/features/catalog/useProducts'
import { formatPrice } from '@/lib/format'

/** 12 fills full rows on 2, 3 and 4 columns */
const PAGE_SIZE = 12

const gridClass = 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4'

export function CatalogPage() {
  const { params, update, hasFilters } = useCatalogParams()
  const products = useProducts(toProductQuery(params, PAGE_SIZE))
  const [filtersOpen, setFiltersOpen] = useState(false)
  // First load, or a new page / sort / filter is loading (the old list is only a placeholder).
  // A quiet background refresh of the same list doesn't count.
  const loadingNewList = products.isPending || products.isPlaceholderData

  // New page → start at the top of the list
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [params.page])

  const priceLabel =
    params.minPrice !== undefined && params.maxPrice !== undefined
      ? `${formatPrice(params.minPrice)} – ${formatPrice(params.maxPrice)}`
      : params.minPrice !== undefined
        ? `From ${formatPrice(params.minPrice)}`
        : params.maxPrice !== undefined
          ? `Up to ${formatPrice(params.maxPrice)}`
          : null

  const clearFilters = () => update({ minPrice: undefined, maxPrice: undefined })

  // key: when the URL's prices change (e.g. "Clear"), the form starts again from them
  const priceFilter = (onApplied?: () => void) => (
    <PriceFilter
      key={`${params.minPrice}-${params.maxPrice}`}
      minPrice={params.minPrice}
      maxPrice={params.maxPrice}
      onApply={(range) => {
        update(range)
        onApplied?.()
      }}
    />
  )

  return (
    <section className="space-y-6">
      <title>Shop · Nimble</title>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl font-bold">Shop</h1>
        {products.data && (
          <p className="text-muted" aria-live="polite">
            {products.data.meta.totalItems}{' '}
            {products.data.meta.totalItems === 1 ? 'product' : 'products'}
            {params.q && ` for “${params.q}”`}
          </p>
        )}
      </div>

      <div className="lg:grid lg:grid-cols-[16rem_1fr] lg:gap-8">
        {/* Desktop: filters always visible */}
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-24 space-y-4 rounded-xl border border-line bg-surface p-4">
            {priceFilter()}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-11 w-full rounded-lg font-medium text-primary hover:bg-page"
              >
                Clear filters
              </button>
            )}
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          <SearchBox value={params.q ?? ''} onSearch={(q, options) => update({ q }, options)} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Phones and tablets: filters in a bottom sheet */}
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                aria-haspopup="dialog"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-muted bg-surface px-3 font-medium text-ink lg:hidden"
              >
                <SlidersHorizontal className="size-5" aria-hidden="true" />
                Filters
              </button>
              {priceLabel && (
                <button
                  type="button"
                  onClick={clearFilters}
                  aria-label={`Remove price filter ${priceLabel}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full bg-highlight px-3 text-sm font-semibold text-on-accent"
                >
                  {priceLabel}
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <SortSelect
              value={params.sort}
              options={sortOptions}
              onChange={(sort) => update({ sort })}
            />
          </div>

          {/* Announced to screen readers; the shimmer cards are only visual */}
          <p className="sr-only" role="status">
            {loadingNewList ? 'Loading products…' : ''}
          </p>

          {loadingNewList ? (
            <ul className={gridClass} aria-busy="true">
              {Array.from({ length: PAGE_SIZE }, (_, i) => (
                <li key={i}>
                  <ProductCardSkeleton />
                </li>
              ))}
            </ul>
          ) : products.isError ? (
            <ErrorState message={products.error.message} onRetry={() => products.refetch()} />
          ) : products.data.data.length === 0 ? (
            <div className="space-y-4 py-12 text-center">
              <p className="text-muted">
                {params.q
                  ? `No products match “${params.q}”${hasFilters ? ' with these filters' : ''}.`
                  : hasFilters
                    ? 'No products match these filters.'
                    : 'No products on this page.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  params.q || hasFilters
                    ? update({ q: undefined, minPrice: undefined, maxPrice: undefined })
                    : update({})
                }
                className="min-h-11 font-semibold text-primary underline underline-offset-4"
              >
                {params.q || hasFilters ? 'Clear search and filters' : 'Back to the first page'}
              </button>
            </div>
          ) : (
            <>
              <ul className={gridClass}>
                {products.data.data.map((product) => (
                  <li key={product.id}>
                    <ProductCard product={product} />
                  </li>
                ))}
              </ul>
              <Pagination meta={products.data.meta} />
            </>
          )}
        </div>
      </div>

      <Drawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        label="Filters"
        side="bottom"
      >
        <div className="space-y-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Filters</h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label="Close filters"
              className="inline-flex size-11 items-center justify-center rounded-lg text-primary hover:bg-page"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>
          {priceFilter(() => setFiltersOpen(false))}
        </div>
      </Drawer>
    </section>
  )
}
