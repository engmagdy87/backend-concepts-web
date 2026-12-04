import { LoaderCircle, Lock } from 'lucide-react'
import { useEffect } from 'react'
import { primaryButtonClass } from '@/components/form'
import { useStartCheckout } from '@/features/checkout/useCheckout'
import { formatPrice } from '@/lib/format'

/** Starts Stripe Checkout. Stays busy after success: the browser is leaving for Stripe. */
export function PayButton({
  subtotal,
  blocked = false,
}: {
  subtotal: number
  /** Something in the cart can't be bought: the summary explains, the button waits */
  blocked?: boolean
}) {
  const checkout = useStartCheckout()
  const busy = checkout.isPending || checkout.isSuccess
  const { reset } = checkout

  // Back from Stripe: the browser may show this page from its back/forward cache, exactly as
  // it was (spinning). Reset the button so it can be used again.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) reset()
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [reset])

  // A failed attempt's message (e.g. 409 "no longer available") belongs to that cart: once the
  // cart changes, or the summary explains why paying is blocked, it would only repeat or mislead
  useEffect(() => {
    reset()
  }, [subtotal, blocked, reset])

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => checkout.mutate()}
        disabled={busy || blocked}
        aria-busy={busy}
        className={`${primaryButtonClass} min-h-12 whitespace-nowrap ${blocked ? 'disabled:cursor-not-allowed disabled:opacity-50' : 'disabled:cursor-wait'}`}
      >
        {busy ? (
          <>
            <LoaderCircle
              className="size-6 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            {/* The spinner says "wait" on screen; this says it to screen readers */}
            <span className="sr-only">Opening payment…</span>
          </>
        ) : (
          <>
            <Lock className="size-5" aria-hidden="true" />
            Pay {formatPrice(subtotal)}
          </>
        )}
      </button>
      <p className="text-sm text-muted">
        You pay on Stripe's secure page.
        {/* Test mode only: no real money moves */}
        {import.meta.env.DEV && ' Test card: 4242 4242 4242 4242, any future date, any CVC.'}
      </p>
      {checkout.isError && (
        <p role="alert" className="text-sm text-danger">
          {checkout.error.message}
        </p>
      )}
    </div>
  )
}
