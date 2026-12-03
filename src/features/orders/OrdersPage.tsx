import { Package } from 'lucide-react'
import { Link } from 'react-router'
import type { Order } from '@/api/schema'
import { ErrorState } from '@/components/ErrorState'
import { useOrders } from '@/features/orders/useOrders'
import { formatDateTime, formatPrice } from '@/lib/format'

export function OrdersPage() {
  const orders = useOrders()

  return (
    <section className="space-y-6">
      <title>My orders · Nimble</title>
      <h1 className="text-3xl font-bold">My orders</h1>

      {orders.data ? (
        orders.data.length === 0 ? (
          <NoOrders />
        ) : (
          <ol className="space-y-4">
            {orders.data.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} />
              </li>
            ))}
          </ol>
        )
      ) : orders.isError ? (
        <ErrorState message={orders.error.message} onRetry={() => orders.refetch()} />
      ) : (
        <OrdersSkeleton />
      )}
    </section>
  )
}

function OrderCard({ order }: { order: Order }) {
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const paid = order.status === 'paid'

  return (
    <article
      aria-labelledby={`order-${order.id}`}
      className="rounded-xl border border-line bg-surface"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line p-4 sm:px-6">
        <div>
          <h2 id={`order-${order.id}`} className="text-lg font-semibold">
            Order #{order.id}
          </h2>
          <p className="text-sm text-muted">
            <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time> · {count}{' '}
            {count === 1 ? 'item' : 'items'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge paid={paid} />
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
                  className="font-medium text-primary hover:underline"
                >
                  {item.title}
                </Link>
              ) : (
                <span className="font-medium text-ink">{item.title}</span>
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

function StatusBadge({ paid }: { paid: boolean }) {
  return paid ? (
    <span className="rounded-full border border-success px-2.5 py-0.5 text-sm font-semibold text-success">
      Paid
    </span>
  ) : (
    <span className="rounded-full border border-line px-2.5 py-0.5 text-sm font-semibold text-muted">
      Not paid
    </span>
  )
}

function NoOrders() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border border-line bg-surface p-8 text-center">
      <Package className="size-12 text-muted" aria-hidden="true" />
      <p className="text-lg font-semibold text-ink">No orders yet</p>
      <p className="text-muted">When you pay for a cart, your order shows up here.</p>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
      >
        Start shopping
      </Link>
    </div>
  )
}

function OrdersSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1].map((i) => (
        <div key={i} className="space-y-3 rounded-xl border border-line bg-surface p-4 sm:p-6">
          <div className="skeleton h-5 w-1/3 rounded" />
          <div className="skeleton h-4 w-1/2 rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
        </div>
      ))}
    </div>
  )
}
