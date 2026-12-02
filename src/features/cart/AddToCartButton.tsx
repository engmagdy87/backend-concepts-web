import { Check, LoaderCircle, ShoppingCart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ApiError } from '@/api/errors'
import { useIsLoggedIn } from '@/features/auth/useAuth'
import { useAddToCart, useCartQuantity } from '@/features/cart/useCart'

type AddToCartButtonProps = {
  productId: number
  productTitle: string
  /** full: a wide "Add to cart" button (product page); icon: a small round button (cards) */
  variant: 'full' | 'icon'
}

/**
 * Adds one unit. Logged out → the login page, which brings you back here.
 * Shows "Adding…", then "Added" for 2 s; the header badge updates from the new cart.
 */
export function AddToCartButton({ productId, productTitle, variant }: AddToCartButtonProps) {
  const isLoggedIn = useIsLoggedIn()
  const navigate = useNavigate()
  const location = useLocation()
  const add = useAddToCart()
  const inCart = useCartQuantity(productId)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    if (!justAdded) return
    const timer = setTimeout(() => setJustAdded(false), 2000)
    return () => clearTimeout(timer)
  }, [justAdded])

  function onClick() {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: location.pathname + location.search } })
      return
    }
    add.mutate(productId, { onSuccess: () => setJustAdded(true) })
  }

  const errorText = add.error
    ? add.error instanceof ApiError && add.error.status === 404
      ? 'This product is no longer available.'
      : add.error.message
    : null

  const icon = add.isPending ? (
    <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
  ) : justAdded ? (
    <Check className="size-5" aria-hidden="true" />
  ) : (
    <ShoppingCart className="size-5" aria-hidden="true" />
  )

  // Announced by screen readers (the icon button's label alone doesn't change)
  const status = (
    <span className="sr-only" role="status">
      {justAdded ? `${productTitle} added to cart` : ''}
    </span>
  )

  if (variant === 'icon') {
    return (
      <>
        <button
          type="button"
          onClick={onClick}
          disabled={add.isPending}
          aria-label={
            inCart > 0
              ? `Add one more ${productTitle} to cart, ${inCart} in cart`
              : `Add ${productTitle} to cart`
          }
          title={errorText ?? (inCart > 0 ? `${inCart} in your cart. Add one more` : 'Add to cart')}
          // relative z-10: above the card's full-size link, so this click adds instead of opening
          className={`relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors disabled:cursor-wait ${
            justAdded
              ? 'bg-success text-white'
              : errorText
                ? 'bg-danger text-on-danger'
                : 'bg-primary text-on-primary hover:bg-accent hover:text-on-accent'
          }`}
        >
          {icon}
          {/* How many are already in the cart, like the header badge */}
          {inCart > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-semibold text-on-accent ring-2 ring-surface"
            >
              {inCart > 99 ? '99+' : inCart}
            </span>
          )}
        </button>
        {status}
      </>
    )
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onClick}
        disabled={add.isPending}
        className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-6 text-lg font-semibold transition-colors disabled:cursor-wait sm:w-auto ${
          justAdded
            ? 'bg-success text-white'
            : 'bg-primary text-on-primary hover:bg-accent hover:text-on-accent'
        }`}
      >
        {icon}
        {add.isPending ? 'Adding…' : justAdded ? 'Added' : 'Add to cart'}
      </button>
      {status}
      {errorText && (
        <p role="alert" className="text-sm text-danger">
          {errorText}
        </p>
      )}
    </div>
  )
}
