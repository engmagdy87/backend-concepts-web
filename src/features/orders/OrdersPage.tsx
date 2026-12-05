import { Package } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { ErrorState } from '@/components/ErrorState'
import { Pagination } from '@/components/Pagination'
import { OrderCard } from '@/features/orders/OrderCard'
import { useOrders } from '@/features/orders/useOrders'

/** The page lives in the address (?page=2); a bad value means page 1 */
function usePageParam() {
  const [searchParams] = useSearchParams()
  const page = Number(searchParams.get('page'))
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export function OrdersPage() {
  const page = usePageParam()
  const orders = useOrders(page)
  const loadingNewPage = orders.isPlaceholderData

  return (
    <section className="space-y-6">
      <title>My orders · Nimble</title>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl font-bold">My orders</h1>
        {orders.data && orders.data.meta.totalItems > 0 && (
          <p className="text-muted" aria-live="polite">
            {orders.data.meta.totalItems} {orders.data.meta.totalItems === 1 ? 'order' : 'orders'}
          </p>
        )}
      </div>

      {orders.data ? (
        orders.data.data.length === 0 ? (
          orders.data.meta.totalItems === 0 ? (
            <NoOrders />
          ) : (
            <PastTheEnd />
          )
        ) : (
          <>
            <ol
              className={`space-y-4 transition-opacity ${loadingNewPage ? 'opacity-60' : ''}`}
              aria-busy={loadingNewPage}
            >
              {orders.data.data.map((order) => (
                <li key={order.id}>
                  <OrderCard order={order} asLink />
                </li>
              ))}
            </ol>
            <Pagination meta={orders.data.meta} />
          </>
        )
      ) : orders.isError ? (
        <ErrorState message={orders.error.message} onRetry={() => orders.refetch()} />
      ) : (
        <OrdersSkeleton />
      )}
    </section>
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

/** ?page=99 on a list with fewer pages */
function PastTheEnd() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border border-line bg-surface p-8 text-center">
      <p className="text-lg font-semibold text-ink">No orders on this page</p>
      <Link to="/orders" className="min-h-11 font-semibold text-primary hover:underline">
        Back to the first page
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
