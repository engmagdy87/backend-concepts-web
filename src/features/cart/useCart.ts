import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import type { CartItem } from '@/api/schema'
import { useIsLoggedIn } from '@/features/auth/useAuth'
import { saveFile } from '@/lib/download'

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

/** How many of this product are in the cart (0 when it isn't, or when logged out) */
export function useCartQuantity(productId: number) {
  const cart = useCart()
  return cart.data?.find((line) => line.product.id === productId)?.quantity ?? 0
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

/**
 * Every cart change shares this key and scope. Same scope = TanStack sends the requests one
 * after another, never together, so each answer includes every change before it and the
 * last answer is always the newest cart. (It also kept quick taps safe while the backend
 * could lose an add sent at the same moment; that was fixed there on 2026-12-03.)
 */
export const cartMutation = { mutationKey: ['cart', 'change'], scope: { id: 'cart' } }

/**
 * Add one unit of a product. The API answers with the whole updated cart, so the cache is
 * replaced with it directly: the badge and the cart page update without another request.
 */
export function useAddToCart() {
  const queryClient = useQueryClient()
  return useMutation({
    ...cartMutation,
    mutationFn: (productId: number) => unwrap(api.POST('/cart/items', { body: { productId } })),
    onSuccess: (response) => {
      // A change still queued after this one will bring a newer cart
      if (queryClient.isMutating({ mutationKey: cartMutation.mutationKey }) === 1) {
        queryClient.setQueryData(queryKeys.cart, { data: response.data })
      }
    },
  })
}

export type CartChange =
  | { type: 'add'; productId: number }
  | { type: 'remove'; productId: number }
  /** The whole line, e.g. a product that's no longer for sale */
  | { type: 'removeLine'; productId: number; quantity: number }
  | { type: 'clear' }

/** Lines whose product was hidden by an admin after it went into the cart: they can't be paid */
export function isUnavailable(line: CartItem) {
  return !line.product.isPublished
}

type CartCache = { data: CartItem[] }

/** What the cart will look like after the change (the guess shown before the server answers) */
function applyChange(lines: CartItem[], change: CartChange): CartItem[] {
  if (change.type === 'clear') return []
  if (change.type === 'removeLine') return lines.filter((l) => l.product.id !== change.productId)
  const step = change.type === 'add' ? 1 : -1
  return lines
    .map((line) =>
      line.product.id === change.productId ? { ...line, quantity: line.quantity + step } : line,
    )
    .filter((line) => line.quantity > 0)
}

async function sendChange(change: CartChange) {
  if (change.type === 'clear') return unwrap(api.DELETE('/cart'))
  if (change.type === 'removeLine') {
    // The API removes one unit per call and has no "remove line"; lines are short, so send
    // one call per unit, in order. The last answer is the cart without the line.
    const body = { productId: change.productId }
    let response = await unwrap(api.DELETE('/cart/items', { body }))
    for (let i = 1; i < change.quantity; i++) {
      response = await unwrap(api.DELETE('/cart/items', { body }))
    }
    return response
  }
  const body = { productId: change.productId }
  return change.type === 'add'
    ? unwrap(api.POST('/cart/items', { body }))
    : unwrap(api.DELETE('/cart/items', { body }))
}

/**
 * +1 / −1 / clear on the cart page, optimistic: the cart changes on screen at once, the
 * request goes out, and on failure the cart goes back to how it was.
 *
 * Fast clicks queue several requests (sent one by one, see cartMutation). Only the last
 * one writes the server's cart into the cache: earlier answers don't include the clicks
 * still waiting, and would make the number jump back for a moment.
 */
export function useChangeCart() {
  const queryClient = useQueryClient()
  // Queued and running changes both count; this one is still counted in its own callbacks
  const isLastRunning = () =>
    queryClient.isMutating({ mutationKey: cartMutation.mutationKey }) === 1

  return useMutation({
    ...cartMutation,
    mutationFn: sendChange,
    onMutate: async (change) => {
      // A GET /cart in flight would overwrite the guess with the old cart
      await queryClient.cancelQueries({ queryKey: queryKeys.cart })
      const before = queryClient.getQueryData<CartCache>(queryKeys.cart)
      if (before) {
        queryClient.setQueryData<CartCache>(queryKeys.cart, {
          data: applyChange(before.data, change),
        })
      }
      return { before }
    },
    onError: (_error, _change, context) => {
      // Alone: put the cart back. With other clicks in flight, the refetch below fixes it
      if (isLastRunning() && context?.before) {
        queryClient.setQueryData(queryKeys.cart, context.before)
      }
    },
    onSuccess: (response) => {
      if (isLastRunning()) queryClient.setQueryData(queryKeys.cart, { data: response.data })
    },
    onSettled: (_data, error) => {
      // After a failure among several clicks, ask the server what the cart really is
      if (error && isLastRunning()) void queryClient.invalidateQueries({ queryKey: queryKeys.cart })
    },
  })
}

/**
 * Download the cart as a PDF quote (`GET /cart/quote`). It needs the token, so it goes
 * through the API client (not a plain link) and is saved from memory. Same scope as the
 * cart changes: a quote asked for right after a tap waits for that change to be saved.
 */
export function useDownloadQuote() {
  return useMutation({
    scope: cartMutation.scope,
    mutationFn: async () => {
      const pdf = await unwrap(api.GET('/cart/quote', { parseAs: 'blob' }))
      // The backend names it "quote.pdf", but other sites can't read that header (CORS)
      // Local date, YYYY-MM-DD (toISOString would give the UTC day, off by one at night)
      const date = new Date().toLocaleDateString('en-CA')
      saveFile(pdf, `nimble-quote-${date}.pdf`)
    },
  })
}
