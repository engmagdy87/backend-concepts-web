import type { paths } from '@/api/schema'

/** The options GET /shop/products accepts (page, limit, sort, order, minPrice, maxPrice, q) */
export type ProductListQuery = NonNullable<paths['/shop/products']['get']['parameters']['query']>

/**
 * Every cache key in one place. Keys are arrays from general to specific, so one call can
 * refresh a whole group: invalidateQueries({ queryKey: queryKeys.products.all }) refreshes
 * every product list and product page (used later when a product changes).
 */
export const queryKeys = {
  health: ['health'] as const,
  products: {
    all: ['products'] as const,
    lists: ['products', 'list'] as const,
    list: (query: ProductListQuery) => ['products', 'list', query] as const,
    detail: (id: number) => ['products', 'detail', id] as const,
  },
  me: ['me'] as const,
  cart: ['cart'] as const,
  orders: ['orders'] as const,
}
