import { ImageOff } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import type { Product } from '@/api/schema'
import { AddToCartButton } from '@/features/cart/AddToCartButton'
import { formatPrice } from '@/lib/format'
import { imageSrc } from '@/lib/images'

export function ProductCard({ product }: { product: Product }) {
  const src = imageSrc(product.imageUrl)
  // Remember this list's address (page, sort, filters, search) for the product page's Back link
  const location = useLocation()

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-shadow hover:shadow-md">
      {/* Product photos have white backgrounds, so the photo area stays white in both themes */}
      <div className="aspect-square bg-white">
        {src ? (
          <img
            src={src}
            alt=""
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
            className="size-full object-contain p-3 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none sm:p-4"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted">
            <ImageOff className="size-10" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <h2 className="line-clamp-2 text-sm font-semibold sm:text-base">
          {/* The whole card is clickable: the link's ::after covers it */}
          <Link
            to={`/products/${product.id}`}
            state={{ from: location.pathname + location.search }}
            className="after:absolute after:inset-0"
          >
            {product.title}
          </Link>
        </h2>
        <div className="mt-auto flex items-center justify-between gap-2">
          <p className="font-bold text-ink sm:text-lg">{formatPrice(product.price)}</p>
          <AddToCartButton productId={product.id} productTitle={product.title} variant="icon" />
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div
      className="h-full overflow-hidden rounded-xl border border-line bg-surface"
      aria-hidden="true"
    >
      <div className="skeleton aspect-square" />
      <div className="space-y-3 p-3 sm:p-4">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
        <div className="skeleton h-5 w-1/3 rounded" />
      </div>
    </div>
  )
}
