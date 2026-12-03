import { CircleCheck, Clock, LoaderCircle, TriangleAlert } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { ApiError } from '@/api/errors'
import {
  Actions,
  Panel,
  primaryLinkClass,
  secondaryLinkClass,
} from '@/features/checkout/CheckoutPanel'
import { useConfirmPayment } from '@/features/checkout/useCheckout'

/**
 * Stripe sends the browser here after paying: /checkout/success?session_id=cs_…
 * (this path must stay exactly so: the backend builds it from FRONTEND_URL).
 */
export function CheckoutSuccessPage() {
  const [params] = useSearchParams()
  const raw = params.get('session_id')
  // Stripe's checkout ids start with cs_; anything else can't be one, so don't ask the API
  const sessionId = raw?.startsWith('cs_') ? raw : null
  const payment = useConfirmPayment(sessionId)

  if (!sessionId) {
    return (
      <Panel icon={<Warning />} title="This payment link is incomplete">
        <p className="text-muted">It doesn't say which payment to check.</p>
        <Actions secondary={{ to: '/cart', label: 'Back to cart' }} />
      </Panel>
    )
  }

  if (payment.isPending) {
    return (
      <Panel
        icon={
          <LoaderCircle
            className="size-12 animate-spin text-primary motion-reduce:animate-none"
            aria-hidden="true"
          />
        }
        title="Confirming your payment…"
      >
        <p className="text-muted">This takes a moment.</p>
      </Panel>
    )
  }

  if (payment.isError) {
    const status = payment.error instanceof ApiError ? payment.error.status : 0
    if (status === 402) {
      // Some payment methods confirm later; asking again is the fix
      return (
        <Panel
          icon={<Clock className="size-12 text-accent" aria-hidden="true" />}
          title="Your payment isn't complete yet"
        >
          <p className="text-muted">
            Your cart is unchanged. If you just paid, wait a moment and check again.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => payment.refetch()}
              disabled={payment.isFetching}
              className={`${primaryLinkClass} disabled:cursor-wait disabled:opacity-60`}
            >
              {payment.isFetching ? 'Checking…' : 'Check again'}
            </button>
            <Link to="/cart" className={secondaryLinkClass}>
              Back to cart
            </Link>
          </div>
        </Panel>
      )
    }
    return (
      <Panel
        icon={<Warning />}
        title={
          status === 404 ? "We couldn't find this payment" : "We couldn't confirm your payment"
        }
      >
        <p className="text-muted">
          {status === 0 || status >= 500
            ? `${payment.error.message} Your payment is safe: check again in a moment.`
            : 'If you paid, your order will show in My orders.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {(status === 0 || status >= 500) && (
            <button type="button" onClick={() => payment.refetch()} className={primaryLinkClass}>
              Try again
            </button>
          )}
          <Link to="/orders" className={secondaryLinkClass}>
            My orders
          </Link>
        </div>
      </Panel>
    )
  }

  return (
    <Panel
      icon={<CircleCheck className="size-12 text-success" aria-hidden="true" />}
      title="Thank you! Your payment went through"
    >
      <p className="text-ink">
        Order <span className="font-semibold">#{payment.data.orderId}</span> is paid.
      </p>
      <Actions
        primary={{ to: '/orders', label: 'View my orders' }}
        secondary={{ to: '/', label: 'Continue shopping' }}
      />
    </Panel>
  )
}

function Warning() {
  return <TriangleAlert className="size-12 text-danger" aria-hidden="true" />
}
