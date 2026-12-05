import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import { useIsLoggedIn } from '@/features/auth/useAuth'

export const ORDERS_PAGE_SIZE = 10

/** One page of my orders, newest first, each with its items (the server sorts them) */
export function useOrders(page: number) {
  const isLoggedIn = useIsLoggedIn()
  const query = { page, limit: ORDERS_PAGE_SIZE }
  return useQuery({
    queryKey: queryKeys.orderList(query),
    queryFn: () => unwrap(api.GET('/orders', { params: { query } })),
    placeholderData: keepPreviousData,
    enabled: isLoggedIn,
  })
}

/** One of my orders. The server answers 404 ORDER_NOT_FOUND for a missing or someone else's order */
export function useOrder(id: number | null) {
  const isLoggedIn = useIsLoggedIn()
  return useQuery({
    queryKey: queryKeys.order(id ?? 0),
    queryFn: () => unwrap(api.GET('/orders/{id}', { params: { path: { id: id as number } } })),
    select: (response) => response.data,
    enabled: isLoggedIn && id !== null,
  })
}
