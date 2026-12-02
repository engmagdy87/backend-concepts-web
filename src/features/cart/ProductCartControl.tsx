import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { AddToCartButton } from '@/features/cart/AddToCartButton'
import { QuantityStepper } from '@/features/cart/QuantityStepper'
import { useCartQuantity, useChangeCart } from '@/features/cart/useCart'

type ProductCartControlProps = {
  productId: number
  productTitle: string
  /** inline: under the price; bar: the phone bottom bar (fills the width) */
  layout: 'inline' | 'bar'
}

/**
 * Not in the cart yet: "Add to cart". Already in it: the same − qty + as on the cart page,
 * so the page tells you what you already have. The phone bar also gets "Go to cart": the
 * header icon is far from the thumb there. On larger screens the header icon is enough.
 */
export function ProductCartControl({ productId, productTitle, layout }: ProductCartControlProps) {
  const quantity = useCartQuantity(productId)
  const changeCart = useChangeCart()
  const addRef = useRef<HTMLButtonElement>(null)

  // "Add to cart" disappears when it works; give its focus to + so a keyboard user isn't lost.
  // (focus() does nothing on the copy hidden by CSS, so only the visible one takes it.)
  const previous = useRef(quantity)
  useEffect(() => {
    if (previous.current === 0 && quantity > 0 && document.activeElement === document.body) {
      addRef.current?.focus()
    }
    previous.current = quantity
  }, [quantity])

  if (quantity === 0) {
    return (
      <div className={layout === 'bar' ? '[&_button]:w-full' : undefined}>
        <AddToCartButton productId={productId} productTitle={productTitle} variant="full" />
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <QuantityStepper
          quantity={quantity}
          productTitle={productTitle}
          addRef={addRef}
          onAdd={() => changeCart.mutate({ type: 'add', productId })}
          onRemove={() => changeCart.mutate({ type: 'remove', productId })}
        />
        {layout === 'bar' && (
          <Link
            to="/cart"
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-primary px-4 font-semibold whitespace-nowrap text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
          >
            Go to cart
          </Link>
        )}
      </div>
      {layout === 'inline' && <p className="text-sm text-muted">In your cart</p>}
      {changeCart.isError && (
        <p role="alert" className="text-sm text-danger">
          Your cart couldn't be updated: {changeCart.error.message}
        </p>
      )}
    </div>
  )
}
