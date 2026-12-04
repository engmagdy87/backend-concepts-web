import type { AdminOrder } from '@/api/schema'
import { ErrorState } from '@/components/ErrorState'
import { FilterTabs } from '@/components/FilterTabs'
import { Pagination } from '@/components/Pagination'
import {
  orderStatusOptions,
  toAdminOrderQuery,
  useAdminOrderParams,
} from '@/features/admin/adminOrderParams'
import { useAdminOrders } from '@/features/admin/useAdminOrders'
import { useForbidden } from '@/features/admin/useForbidden'
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge'
import { formatDateTime, formatPrice } from '@/lib/format'
import { AdminOnlyPage } from '@/pages/AdminOnlyPage'

const PAGE_SIZE = 20

/** Every customer's orders, newest first: who, when, what, how much, paid or not */
export function AdminOrdersPage() {
  const { params, setStatus } = useAdminOrderParams()
  const orders = useAdminOrders(toAdminOrderQuery(params, PAGE_SIZE))
  const loadingNewList = orders.isPending || orders.isPlaceholderData
  const forbidden = useForbidden(orders.error)

  if (forbidden) return <AdminOnlyPage />

  return (
    <section className="space-y-6">
      <title>Orders · Admin · Nimble</title>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl font-bold">Orders</h1>
        {orders.data && (
          <p className="text-muted" aria-live="polite">
            {orders.data.meta.totalItems} {orders.data.meta.totalItems === 1 ? 'order' : 'orders'}
          </p>
        )}
      </div>

      <FilterTabs
        label="Show"
        value={params.status}
        options={orderStatusOptions}
        onChange={setStatus}
      />

      <p className="sr-only" role="status">
        {loadingNewList ? 'Loading orders…' : ''}
      </p>

      {loadingNewList ? (
        <ListSkeleton />
      ) : orders.isError ? (
        <ErrorState message={orders.error.message} onRetry={() => orders.refetch()} />
      ) : orders.data.data.length === 0 ? (
        <div className="space-y-4 rounded-xl border border-line bg-surface py-12 text-center">
          <p className="text-muted">
            {params.status === 'all' ? 'No orders yet.' : 'No orders match.'}
          </p>
          {params.status !== 'all' && (
            <button
              type="button"
              onClick={() => setStatus('all')}
              className="min-h-11 font-semibold text-primary underline underline-offset-4"
            >
              Show all orders
            </button>
          )}
        </div>
      ) : (
        <>
          <OrderTable orders={orders.data.data} />
          <OrderCards orders={orders.data.data} />
          <Pagination meta={orders.data.meta} />
        </>
      )}
    </section>
  )
}

function Buyer({ order }: { order: AdminOrder }) {
  // A deleted user's orders stay (and count in the sales numbers); only the buyer is gone
  if (!order.user) return <p className="text-muted">Deleted user</p>
  return (
    <div className="min-w-0">
      <p className="truncate font-medium">
        {order.user.firstName} {order.user.lastName}
      </p>
      <p className="truncate text-sm text-muted">{order.user.email}</p>
    </div>
  )
}

/** "3 items", opening to the lines (title and price copied at checkout) */
function Items({ order }: { order: AdminOrder }) {
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0)
  return (
    <details className="group">
      <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-lg font-medium text-primary underline-offset-4 hover:underline">
        {count} {count === 1 ? 'item' : 'items'}
      </summary>
      <ul className="space-y-1 pb-2 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3">
            <span className="min-w-0">{item.title}</span>
            <span className="shrink-0 text-muted tabular-nums">
              {item.quantity} × {formatPrice(item.price)}
            </span>
          </li>
        ))}
      </ul>
    </details>
  )
}

/** Tablets and up: a table */
function OrderTable({ orders }: { orders: AdminOrder[] }) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
      <table className="w-full text-left">
        <caption className="sr-only">Orders</caption>
        <thead className="bg-page text-sm text-muted">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              Order
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Customer
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Items
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Total
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((order) => (
            <tr key={order.id} className="align-top">
              <td className="px-4 py-3 whitespace-nowrap">
                <p className="font-semibold">#{order.id}</p>
                <time dateTime={order.createdAt} className="text-sm text-muted">
                  {formatDateTime(order.createdAt)}
                </time>
              </td>
              <td className="max-w-64 px-4 py-3">
                <Buyer order={order} />
              </td>
              <td className="w-1/3 px-4 py-1">
                <Items order={order} />
              </td>
              <td className="px-4 py-3 text-right font-semibold whitespace-nowrap tabular-nums">
                {formatPrice(order.total)}
              </td>
              <td className="px-4 py-3">
                <OrderStatusBadge paid={order.status === 'paid'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Phones: one card per order */
function OrderCards({ orders }: { orders: AdminOrder[] }) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface md:hidden">
      {orders.map((order) => (
        <li key={order.id} className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">Order #{order.id}</p>
              <time dateTime={order.createdAt} className="text-sm text-muted">
                {formatDateTime(order.createdAt)}
              </time>
            </div>
            <div className="flex flex-col items-end gap-1">
              <p className="font-bold tabular-nums">{formatPrice(order.total)}</p>
              <OrderStatusBadge paid={order.status === 'paid'} />
            </div>
          </div>
          <Buyer order={order} />
          <Items order={order} />
        </li>
      ))}
    </ul>
  )
}

function ListSkeleton() {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface" aria-busy="true">
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className="space-y-2 p-4" aria-hidden="true">
          <div className="skeleton h-4 w-24 rounded" />
          <div className="skeleton h-3 w-1/2 rounded" />
        </li>
      ))}
    </ul>
  )
}
