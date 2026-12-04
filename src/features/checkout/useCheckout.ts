import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { ApiError, unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import { cartMutation } from '@/features/cart/useCart'

/**
 * Pay: the backend turns the cart into a `pending` order and asks Stripe for a payment page;
 * the browser then leaves the app for that page. Stripe sends it back to /checkout/success
 * or /checkout/cancel. Card details never touch this app or the backend.
 *
 * Same scope as cart changes: a tap on + just before Pay is saved first, so the order
 * matches what's on screen.
 */
export function useStartCheckout() {
  const queryClient = useQueryClient()
  return useMutation({
    scope: cartMutation.scope,
    mutationFn: () => unwrap(api.POST('/checkout')),
    // 409: something in the cart was hidden after this page loaded. The message from the server
    // says so; fetching the cart again marks the line "No longer available".
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.cart })
      }
    },
    onSuccess: (response) => {
      const url = new URL(response.data.url)
      // Only ever leave for a secure page (never a `javascript:` or plain http address)
      if (url.protocol !== 'https:') throw new Error('Unexpected payment address')
      window.location.assign(url)
    },
  })
}

/**
 * Back from Stripe: ask the backend whether this checkout is paid. The backend checks with
 * Stripe, marks the order paid and empties the cart. Public (no token): the session id is
 * the proof. Safe to ask twice (React runs effects twice in development; a reload asks again).
 */
export function useConfirmPayment(sessionId: string | null) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: ['checkout', 'success', sessionId],
    queryFn: async () => {
      const response = await unwrap(
        api.GET('/checkout/success', { params: { query: { session_id: sessionId ?? '' } } }),
      )
      // The server just emptied the cart and changed the orders: drop our old copies
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart })
      await queryClient.invalidateQueries({ queryKey: queryKeys.orders })
      return response.data
    },
    enabled: sessionId !== null,
    // The answer won't change on its own (except "not paid yet": see "Check again")
    staleTime: Infinity,
  })
}
