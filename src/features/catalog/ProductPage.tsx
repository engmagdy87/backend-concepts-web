import { ArrowLeft, ImageOff } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { ApiError } from '@/api/errors'
import { ErrorState } from '@/components/ErrorState'
import { ProductCartControl } from '@/features/cart/ProductCartControl'
import { useProduct } from '@/features/catalog/useProduct'
import { formatPrice } from '@/lib/format'
import { imageSrc } from '@/lib/images'
import { NotFoundPage } from '@/pages/NotFoundPage'

/** "/products/abc" or "/products/-1" can't be a product: show "not found" without asking the API */
function readId(value: string | undefined): number | null {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

export function ProductPage() {
  const id = readId(useParams().id)
  if (id === null) return <NotFoundPage />
  // key: a new id starts a fresh page (no leftover state from the previous product)
  return <ProductDetails key={id} id={id} />
}

function ProductDetails({ id }: { id: number }) {
  const product = useProduct(id)
  // The shop page passes its address (with page, sort, filters) so "Back" returns to the same list
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'

  if (product.isError) {
    if (product.error instanceof ApiError && product.error.status === 404) return <NotFoundPage />
    return <ErrorState message={product.error.message} onRetry={() => product.refetch()} />
  }

  const data = product.data
  const src = data ? imageSrc(data.imageUrl) : null

  return (
    // pb-24 on phones: room for the fixed "Add to cart" bar at the bottom
    <article className="space-y-6 pb-24 md:pb-0">
      {data && <title>{`${data.title} · Nimble`}</title>}
      <Link
        to={from}
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-medium text-primary hover:bg-surface"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
        Back to shop
      </Link>

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        {/* Photo: white in both themes (product photos have white backgrounds) */}
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          {!data ? (
            <div className="skeleton aspect-square" />
          ) : src ? (
            <img
              src={src}
              alt={data.title}
              width={800}
              height={800}
              fetchPriority="high"
              className="aspect-square size-full object-contain p-6"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-muted">
              <ImageOff className="size-16" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="space-y-4">
          {data ? (
            <>
              <h1 className="text-2xl font-bold sm:text-3xl">{data.title}</h1>
              <p className="text-2xl font-bold text-ink">{formatPrice(data.price)}</p>
              {/* Tablet and desktop: under the price */}
              <div className="hidden md:block">
                <ProductCartControl productId={data.id} productTitle={data.title} layout="inline" />
              </div>
              <div className="space-y-2 border-t border-line pt-4">
                <h2 className="font-semibold">Description</h2>
                <p className="leading-relaxed whitespace-pre-line text-ink">{data.description}</p>
              </div>
            </>
          ) : (
            <div className="space-y-4" aria-hidden="true">
              <div className="skeleton h-8 w-3/4 rounded" />
              <div className="skeleton h-8 w-1/4 rounded" />
              <div className="skeleton h-24 w-full rounded" />
            </div>
          )}
          <p className="sr-only" role="status">
            {product.isPending ? 'Loading product…' : ''}
          </p>
        </div>
      </div>
      {/* Phones: price + Add to cart in a bar fixed to the bottom, always in thumb reach */}
      {data && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
          <div className="flex items-center gap-3">
            <p className="shrink-0 text-lg font-bold text-ink">{formatPrice(data.price)}</p>
            <div className="flex-1">
              <ProductCartControl productId={data.id} productTitle={data.title} layout="bar" />
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
