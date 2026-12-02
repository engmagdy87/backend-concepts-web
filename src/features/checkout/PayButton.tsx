import { LoaderCircle, Lock } from 'lucide-react'
import { useEffect } from 'react'
import { primaryButtonClass } from '@/components/form'
import { useStartCheckout } from '@/features/checkout/useCheckout'
import { formatPrice } from '@/lib/format'

/** Starts Stripe Checkout. Stays busy after success: the browser is leaving for Stripe. */
export function PayButton({ subtotal }: { subtotal: number }) {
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

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => checkout.mutate()}
        disabled={busy}
        aria-busy={busy}
        className={`${primaryButtonClass} min-h-12 whitespace-nowrap disabled:cursor-wait`}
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
