import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { queryKeys } from '@/api/queryKeys'
import { cartMutation } from '@/features/cart/useCart'
import { showToast } from '@/components/toast'
import { formatPrice } from '@/lib/format'
import { socket, type ServerEvents } from '@/realtime/socket'

/**
 * Turns server news into fresh data. The socket only says *what* changed; the data itself
 * is fetched again over HTTP (invalidate = "this is old": queries on screen refetch now,
 * the others the next time they're shown). Used once, in the Layout.
 */
export function useLiveUpdates() {
  const queryClient = useQueryClient()

  useEffect(() => {
    // A cart change still being saved refetches the cart itself when it ends; refetching now
    // could briefly show the quantity from before the tap
    const refreshCart = () => {
      if (queryClient.isMutating({ mutationKey: cartMutation.mutationKey }) > 0) return
      queryClient.invalidateQueries({ queryKey: queryKeys.cart })
    }

    const onProductsChanged: ServerEvents['products:changed'] = () => {
      // Lists and product pages; a deleted product's page then shows "Page not found".
      // The cart too: its lines show the product's current title and price
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      refreshCart()
    }

    const onOrderPaid: ServerEvents['order:paid'] = ({ orderId, total }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders })
      refreshCart() // paying empties the cart
      // Read the page now, when the news arrives. The success page already says
      // "Thank you", so no second message there
      const { pathname } = window.location
      if (pathname === '/checkout/success') return
      showToast({
        title: `Order #${orderId} is paid`,
        text: `${formatPrice(total)} · thank you!`,
        link: pathname === '/orders' ? undefined : { to: '/orders', label: 'View my orders' },
      })
    }

    // News sent while the connection was down is lost (the server doesn't keep it), so
    // after Socket.IO reconnects by itself, refetch what could have changed. The manager's
    // `reconnect` fires only then, not on the first connect or a login/logout reconnect
    const onReconnect = () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      refreshCart()
      queryClient.invalidateQueries({ queryKey: queryKeys.orders })
    }

    socket.on('products:changed', onProductsChanged)
    socket.on('order:paid', onOrderPaid)
    socket.io.on('reconnect', onReconnect)
    return () => {
      socket.off('products:changed', onProductsChanged)
      socket.off('order:paid', onOrderPaid)
      socket.io.off('reconnect', onReconnect)
    }
  }, [queryClient])
}
