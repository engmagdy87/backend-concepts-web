import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import { useIsLoggedIn } from '@/features/auth/useAuth'

/** My orders, newest first, each with its items (the server sorts them) */
export function useOrders() {
  const isLoggedIn = useIsLoggedIn()
  return useQuery({
    queryKey: queryKeys.orders,
    queryFn: () => unwrap(api.GET('/orders')),
    select: (response) => response.data,
    enabled: isLoggedIn,
  })
}
