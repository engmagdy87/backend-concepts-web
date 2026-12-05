import { Link } from 'react-router'
import type { Order } from '@/api/accountTypes'
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge'
import { formatDateTime, formatPrice } from '@/lib/format'

type OrderCardProps = {
  order: Order
  /** In the list the title links to the order's page; on the page itself it is the h1 */
  asLink?: boolean
}

/** One order: header (number, date, status, total), its items, and a note when unpaid */
export function OrderCard({ order, asLink = false }: OrderCardProps) {
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const paid = order.status === 'paid'
  const Heading = asLink ? 'h2' : 'h1'

  return (
    <article
      aria-labelledby={`order-${order.id}`}
      className="rounded-xl border border-line bg-surface"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line p-4 sm:px-6">
        <div>
          <Heading id={`order-${order.id}`} className="text-lg font-semibold">
            {asLink ? (
              <Link to={`/orders/${order.id}`} className="text-primary hover:underline">
                Order #{order.id}
              </Link>
            ) : (
              `Order #${order.id}`
            )}
          </Heading>
          <p className="text-sm text-muted">
            <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time> · {count}{' '}
            {count === 1 ? 'item' : 'items'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge paid={paid} />
          <p className="text-lg font-bold text-ink">{formatPrice(order.total)}</p>
        </div>
      </header>

      <ul className="divide-y divide-line px-4 sm:px-6">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4 py-3">
            <div className="min-w-0">
              {/* Title and price were copied at checkout; the product may be gone since */}
              {item.productId !== null ? (
                <Link
                  to={`/products/${item.productId}`}
                  className="font-medium break-words text-primary hover:underline"
                >
                  {item.title}
                </Link>
              ) : (
                <span className="font-medium break-words text-ink">{item.title}</span>
              )}
              <p className="text-sm text-muted">
                {item.quantity} × {formatPrice(item.price)}
              </p>
            </div>
            <p className="shrink-0 font-semibold text-ink">
              {formatPrice((Math.round(item.price * 100) * item.quantity) / 100)}
            </p>
          </li>
        ))}
      </ul>

      {!paid && (
        <p className="border-t border-line px-4 py-3 text-sm text-muted sm:px-6">
          Checkout was started but not finished. Nothing was charged.
        </p>
      )}
    </article>
  )
}
