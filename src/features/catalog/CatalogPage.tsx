import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ErrorState } from '@/components/ErrorState'
import { Pagination } from '@/components/Pagination'
import { ProductCard, ProductCardSkeleton } from '@/features/catalog/ProductCard'
import { useProducts } from '@/features/catalog/useProducts'

/** 12 fills full rows on 2, 3 and 4 columns */
const PAGE_SIZE = 12

/** ?page=abc or ?page=-1 → page 1 (the address is typed by people, so be forgiving) */
function readPage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export function CatalogPage() {
  const [searchParams] = useSearchParams()
  const page = readPage(searchParams.get('page'))
  const products = useProducts({ page, limit: PAGE_SIZE })

  // New page → start at the top of the list
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [page])

  return (
    <section className="space-y-6">
      <title>Shop · Nimble</title>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl font-bold">Shop</h1>
        {products.data && (
          <p className="text-muted" aria-live="polite">
            {products.data.meta.totalItems} products
          </p>
        )}
      </div>

      {products.isPending ? (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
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
          <p className="text-muted">No products on this page.</p>
          <Link to="/" className="font-semibold text-primary underline underline-offset-4">
            Back to the first page
          </Link>
        </div>
      ) : (
        <>
          <ul
            className={`grid grid-cols-2 gap-3 transition-opacity sm:gap-4 md:grid-cols-3 lg:grid-cols-4 ${
              products.isPlaceholderData ? 'opacity-60' : ''
            }`}
            aria-busy={products.isPlaceholderData}
          >
            {products.data.data.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
          <Pagination meta={products.data.meta} />
        </>
      )}
    </section>
  )
}
