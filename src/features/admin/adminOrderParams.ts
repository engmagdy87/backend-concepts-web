import { useSearchParams } from 'react-router'
import type { AdminOrderListQuery } from '@/api/queryKeys'

export type OrderStatusFilter = 'all' | 'paid' | 'pending'

export const orderStatusOptions: { value: OrderStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Not paid' },
]

export type AdminOrderParams = { page: number; status: OrderStatusFilter }

function readParams(searchParams: URLSearchParams): AdminOrderParams {
  const page = Number(searchParams.get('page'))
  const status = searchParams.get('status') as OrderStatusFilter
  return {
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    status: orderStatusOptions.some((o) => o.value === status) ? status : 'all',
  }
}

export function toAdminOrderQuery(params: AdminOrderParams, limit: number): AdminOrderListQuery {
  return {
    page: params.page,
    limit,
    ...(params.status !== 'all' && { status: params.status }),
  }
}

/** The order list's options live in the address too (?status=paid&page=2) */
export function useAdminOrderParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = readParams(searchParams)

  function setStatus(status: OrderStatusFilter) {
    const next = new URLSearchParams(searchParams)
    next.delete('page')
    if (status === 'all') next.delete('status')
    else next.set('status', status)
    setSearchParams(next)
  }

  return { params, setStatus }
}
