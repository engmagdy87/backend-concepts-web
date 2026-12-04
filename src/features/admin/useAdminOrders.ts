import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys, type AdminOrderListQuery } from '@/api/queryKeys'

/** One page of every customer's orders, newest first, with items and buyer */
export function useAdminOrders(query: AdminOrderListQuery) {
  return useQuery({
    queryKey: queryKeys.adminOrderList(query),
    queryFn: () => unwrap(api.GET('/admin/orders', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

/** Orders, paid orders and money taken, over every order (not only one page) */
export function useAdminStats() {
  return useQuery({
    queryKey: queryKeys.adminStats,
    queryFn: () => unwrap(api.GET('/admin/stats')),
    select: (response) => response.data,
  })
}
