import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import type { CartItem } from '@/api/schema'
import { useIsLoggedIn } from '@/features/auth/useAuth'

/** The logged-in user's cart lines (none when logged out: guests have no cart) */
export function useCart() {
  const isLoggedIn = useIsLoggedIn()
  return useQuery({
    queryKey: queryKeys.cart,
    queryFn: () => unwrap(api.GET('/cart')),
    select: (response) => response.data,
    enabled: isLoggedIn,
  })
}

/**
 * Totals in whole cents, then back to dollars: adding 0.1 + 0.2 as floats gives
 * 0.30000000000000004, and money must not drift.
 */
export function cartTotals(lines: CartItem[]) {
  let cents = 0
  let count = 0
  for (const line of lines) {
    cents += Math.round(line.product.price * 100) * line.quantity
    count += line.quantity
  }
  return { subtotal: cents / 100, count }
}
