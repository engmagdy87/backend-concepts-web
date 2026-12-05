import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ApiError } from '@/api/errors'
import { ErrorState } from '@/components/ErrorState'
import { OrderCard } from '@/features/orders/OrderCard'
import { useOrder } from '@/features/orders/useOrders'

/** /orders/:id: one of my orders. Someone else's order looks the same as a missing one (404). */
export function OrderDetailPage() {
  const { id: idParam } = useParams()
  const id = Number(idParam)
  const validId = Number.isInteger(id) && id > 0
  const order = useOrder(validId ? id : null)

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <title>{validId ? `Order #${id} · Nimble` : 'Order not found · Nimble'}</title>
      <Link
        to="/orders"
        className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        My orders
      </Link>

      {!validId || (order.error instanceof ApiError && order.error.status === 404) ? (
        <OrderNotFound />
      ) : order.data ? (
        <OrderCard order={order.data} />
      ) : order.isError ? (
        <ErrorState message={order.error.message} onRetry={() => order.refetch()} />
      ) : (
        <div className="space-y-3 rounded-xl border border-line bg-surface p-6" aria-hidden="true">
          <div className="skeleton h-5 w-1/3 rounded" />
          <div className="skeleton h-4 w-1/2 rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
        </div>
      )}
    </section>
  )
}

function OrderNotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 py-8 text-center">
      <p className="text-6xl font-bold text-accent" aria-hidden="true">
        404
      </p>
      <h1 className="text-3xl font-bold">Order not found</h1>
      <p className="text-muted">
        This order doesn't exist, or it isn't one of yours. Check the number and try again.
      </p>
      <Link
        to="/orders"
        className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
      >
        See my orders
      </Link>
    </div>
  )
}
