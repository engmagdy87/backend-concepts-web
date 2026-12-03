import { CircleX } from 'lucide-react'
import { Actions, Panel } from '@/features/checkout/CheckoutPanel'

/**
 * Stripe sends the browser here when the user leaves its payment page without paying:
 * /checkout/cancel (this path must stay exactly so). Nothing to ask the server: the cart
 * was never touched. The unpaid order stays `pending` on the backend.
 */
export function CheckoutCancelPage() {
  return (
    <Panel
      icon={<CircleX className="size-12 text-muted" aria-hidden="true" />}
      title="Payment cancelled"
    >
      <p className="text-muted">Nothing was charged and your cart is unchanged.</p>
      <Actions
        primary={{ to: '/cart', label: 'Back to cart' }}
        secondary={{ to: '/', label: 'Continue shopping' }}
      />
    </Panel>
  )
}
