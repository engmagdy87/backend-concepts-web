import { ImageOff, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import type { CartItem } from '@/api/schema'
import { ErrorState } from '@/components/ErrorState'
import { cartTotals, useCart } from '@/features/cart/useCart'
import { formatPrice } from '@/lib/format'
import { imageSrc } from '@/lib/images'

export function CartPage() {
  const cart = useCart()

  return (
    <section className="space-y-6">
      <title>Your cart · Nimble</title>
      <h1 className="text-3xl font-bold">Your cart</h1>

      {cart.isPending ? (
        <CartSkeleton />
      ) : cart.isError ? (
        <ErrorState message={cart.error.message} onRetry={() => cart.refetch()} />
      ) : cart.data.length === 0 ? (
        <EmptyCart />
      ) : (
        <CartContents lines={cart.data} />
      )}
    </section>
  )
}

function CartContents({ lines }: { lines: CartItem[] }) {
  const { subtotal, count } = cartTotals(lines)

  return (
    // Phones: lines, then the summary. Desktop: lines left, summary right (sticky)
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
        {lines.map((line) => (
          <CartLine key={line.id} line={line} />
        ))}
      </ul>

      <aside
        aria-label="Order summary"
        className="space-y-4 rounded-xl border border-line bg-surface p-4 sm:p-6 lg:sticky lg:top-24"
      >
        <h2 className="text-lg font-semibold">Summary</h2>
        <dl className="space-y-2">
          <div className="flex justify-between text-muted">
            <dt>Items</dt>
            <dd>{count}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-lg font-bold text-ink">
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
        </dl>
        <p className="text-sm text-muted">Payment comes in chapter 5.</p>
      </aside>
    </div>
  )
}

function CartLine({ line }: { line: CartItem }) {
  const { product } = line
  const src = imageSrc(product.imageUrl)
  const lineTotal = (Math.round(product.price * 100) * line.quantity) / 100

  return (
    <li className="flex gap-3 p-3 sm:gap-4 sm:p-4">
      <div className="size-20 shrink-0 overflow-hidden rounded-lg border border-line bg-white sm:size-24">
        {src ? (
          <img
            src={src}
            alt=""
            width={96}
            height={96}
            loading="lazy"
            className="size-full object-contain p-1"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted">
            <ImageOff className="size-6" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 space-y-1">
          <Link
            to={`/products/${product.id}`}
            className="line-clamp-2 font-semibold text-primary hover:underline"
          >
            {product.title}
          </Link>
          <p className="text-sm text-muted">
            {formatPrice(product.price)} each · Qty {line.quantity}
          </p>
        </div>
        <p className="font-bold text-ink sm:text-right">{formatPrice(lineTotal)}</p>
      </div>
    </li>
  )
}

function EmptyCart() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border border-line bg-surface p-8 text-center">
      <ShoppingBag className="size-12 text-muted" aria-hidden="true" />
      <p className="text-lg font-semibold text-ink">Your cart is empty</p>
      <p className="text-muted">Find something you like in the shop.</p>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
      >
        Continue shopping
      </Link>
    </div>
  )
}

function CartSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]" aria-hidden="true">
      <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="skeleton size-20 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-2/3 rounded" />
              <div className="skeleton h-4 w-1/3 rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="skeleton h-40 rounded-xl" />
    </div>
  )
}
