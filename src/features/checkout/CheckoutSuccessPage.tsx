import { CircleCheck, Clock, LoaderCircle, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ApiError } from '@/api/errors'
import { useConfirmPayment } from '@/features/checkout/useCheckout'

const primaryLinkClass =
  'inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent'
const secondaryLinkClass =
  'inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-5 font-semibold text-ink hover:bg-page'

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

/** The centered card every state uses; role="status" so screen readers hear each change */
function Panel({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section
      role="status"
      className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-xl border border-line bg-surface p-8 text-center"
    >
      <title>{`${title} · Nimble`}</title>
      {icon}
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </section>
  )
}

type LinkSpec = { to: string; label: string }

function Actions({ primary, secondary }: { primary?: LinkSpec; secondary: LinkSpec }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {primary && (
        <Link to={primary.to} className={primaryLinkClass}>
          {primary.label}
        </Link>
      )}
      <Link to={secondary.to} className={secondaryLinkClass}>
        {secondary.label}
      </Link>
    </div>
  )
}
