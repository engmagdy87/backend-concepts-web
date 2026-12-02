import { useMutation } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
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
  return useMutation({
    scope: cartMutation.scope,
    mutationFn: () => unwrap(api.POST('/checkout')),
    onSuccess: (response) => {
      const url = new URL(response.data.url)
      // Only ever leave for a secure page (never a `javascript:` or plain http address)
      if (url.protocol !== 'https:') throw new Error('Unexpected payment address')
      window.location.assign(url)
    },
  })
}
