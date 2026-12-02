import { ImageOff } from 'lucide-react'
import { Link } from 'react-router'
import type { Product } from '@/api/schema'
import { formatPrice } from '@/lib/format'
import { imageSrc } from '@/lib/images'

export function ProductCard({ product }: { product: Product }) {
  const src = imageSrc(product.imageUrl)

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-shadow hover:shadow-md">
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
          <Link to={`/products/${product.id}`} className="after:absolute after:inset-0">
            {product.title}
          </Link>
        </h2>
        <p className="mt-auto font-bold text-ink sm:text-lg">{formatPrice(product.price)}</p>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface" aria-hidden="true">
      <div className="aspect-square animate-pulse bg-line motion-reduce:animate-none" />
      <div className="space-y-3 p-3 sm:p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-line motion-reduce:animate-none" />
        <div className="h-5 w-1/3 animate-pulse rounded bg-line motion-reduce:animate-none" />
      </div>
    </div>
  )
}
