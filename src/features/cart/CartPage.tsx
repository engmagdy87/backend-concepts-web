import { CircleAlert, FileDown, ImageOff, LoaderCircle, ShoppingBag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { CartItem } from '@/api/schema'
import { ErrorState } from '@/components/ErrorState'
import { QuantityStepper } from '@/features/cart/QuantityStepper'
import {
  type CartChange,
  cartTotals,
  isUnavailable,
  useCart,
  useChangeCart,
  useDownloadQuote,
} from '@/features/cart/useCart'
import { PayButton } from '@/features/checkout/PayButton'
import { formatPrice } from '@/lib/format'
import { imageSrc } from '@/lib/images'

export function CartPage() {
  const cart = useCart()

  return (
    <section className="space-y-6">
      <title>Your cart · Nimble</title>
      <h1 className="text-3xl font-bold">Your cart</h1>

      {/* A cart already on screen stays there if a later refetch fails */}
      {cart.data ? (
        cart.data.length === 0 ? (
          <EmptyCart />
        ) : (
          <CartContents lines={cart.data} />
        )
      ) : cart.isError ? (
        <ErrorState message={cart.error.message} onRetry={() => cart.refetch()} />
      ) : (
        <CartSkeleton />
      )}
    </section>
  )
}

function CartContents({ lines }: { lines: CartItem[] }) {
  // Hidden products can't be paid for, so the summary counts only what can be bought
  const unavailable = lines.filter(isUnavailable)
  const { subtotal, count } = cartTotals(lines.filter((line) => !isUnavailable(line)))
  // One mutation for the whole page: its error shows once, above the lines
  const changeCart = useChangeCart()
  const change = (c: CartChange) => changeCart.mutate(c)

  return (
    // Phones: lines, then the summary. Desktop: lines left, summary right (sticky)
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
      <div className="space-y-3">
        {changeCart.isError && (
          <p role="alert" className="rounded-lg border border-danger px-4 py-3 text-sm text-danger">
            Your cart couldn't be updated: {changeCart.error.message} The cart shows what's saved.
          </p>
        )}
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {lines.map((line) => (
            <CartLine key={line.id} line={line} onChange={change} />
          ))}
        </ul>
      </div>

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
        {unavailable.length > 0 && (
          <div className="space-y-2 rounded-lg border border-danger p-3">
            <p className="flex gap-2 text-sm text-ink">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
              {unavailable.length === 1
                ? '1 item is no longer available.'
                : `${unavailable.length} items are no longer available.`}{' '}
              {count > 0 &&
                `Remove ${unavailable.length === 1 ? 'it' : 'them'} to pay for the rest.`}
            </p>
            <button
              type="button"
              onClick={() =>
                unavailable.forEach((line) =>
                  change({
                    type: 'removeLine',
                    productId: line.product.id,
                    quantity: line.quantity,
                  }),
                )
              }
              className="min-h-11 w-full rounded-lg border border-danger px-3 text-sm font-semibold text-danger hover:bg-page"
            >
              {unavailable.length === 1 ? 'Remove it' : 'Remove them'}
            </button>
          </div>
        )}
        <PayButton subtotal={subtotal} blocked={unavailable.length > 0 || count === 0} />
        <DownloadQuote />
        <ClearCart onClear={() => change({ type: 'clear' })} />
      </aside>
    </div>
  )
}

function CartLine({ line, onChange }: { line: CartItem; onChange: (c: CartChange) => void }) {
  const { product } = line
  const src = imageSrc(product.imageUrl)
  const lineTotal = (Math.round(product.price * 100) * line.quantity) / 100
  const unavailable = isUnavailable(line)

  return (
    <li className="flex gap-3 p-3 sm:gap-4 sm:p-4">
      <div
        className={`size-20 shrink-0 overflow-hidden rounded-lg border border-line bg-white sm:size-24 ${unavailable ? 'opacity-50 grayscale' : ''}`}
      >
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
          {unavailable ? (
            // Its product page is gone from the shop (404), so no link
            <p className="line-clamp-2 font-semibold text-muted">{product.title}</p>
          ) : (
            <Link
              to={`/products/${product.id}`}
              className="line-clamp-2 font-semibold text-primary hover:underline"
            >
              {product.title}
            </Link>
          )}
          {unavailable ? (
            <>
              <p className="text-sm font-semibold text-danger">No longer available</p>
              <button
                type="button"
                onClick={() =>
                  onChange({ type: 'removeLine', productId: product.id, quantity: line.quantity })
                }
                aria-label={`Remove ${product.title} from cart`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:bg-page"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-muted">{formatPrice(product.price)} each</p>
              <QuantityStepper
                quantity={line.quantity}
                productTitle={product.title}
                onAdd={() => onChange({ type: 'add', productId: product.id })}
                onRemove={() => onChange({ type: 'remove', productId: product.id })}
              />
            </>
          )}
        </div>
        <p
          className={`font-bold sm:text-right ${unavailable ? 'text-muted line-through' : 'text-ink'}`}
        >
          {formatPrice(lineTotal)}
        </p>
      </div>
    </li>
  )
}

/** A PDF of the cart (lines, totals) to save or share before paying */
function DownloadQuote() {
  const quote = useDownloadQuote()
  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => quote.mutate()}
        disabled={quote.isPending}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary px-4 font-semibold text-primary transition-colors hover:bg-page disabled:cursor-wait"
      >
        {quote.isPending ? (
          <LoaderCircle
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        ) : (
          <FileDown className="size-4" aria-hidden="true" />
        )}
        {quote.isPending ? 'Preparing quote…' : 'Download quote (PDF)'}
      </button>
      {quote.isError && (
        <p role="alert" className="text-sm text-danger">
          {quote.error.message}
        </p>
      )}
    </div>
  )
}

/** Two clicks on purpose: emptying the cart can't be undone */
function ClearCart({ onClear }: { onClear: () => void }) {
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-danger hover:bg-page"
      >
        <Trash2 className="size-4" aria-hidden="true" />
        Clear cart
      </button>
    )
  }
  return (
    <div className="space-y-2 rounded-lg border border-danger p-3">
      <p className="text-sm font-medium text-ink">Remove every item from your cart?</p>
      <div className="flex gap-2">
        <button
          type="button"
          // Focus lands here so a keyboard user can answer at once
          autoFocus
          onClick={onClear}
          className="min-h-11 flex-1 rounded-lg bg-danger px-3 text-sm font-semibold text-on-danger"
        >
          Yes, clear
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="min-h-11 flex-1 rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:bg-page"
        >
          Keep items
        </button>
      </div>
    </div>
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
