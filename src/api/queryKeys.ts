import type { paths } from '@/api/schema'

/** The options GET /shop/products accepts (page, limit, sort, order, minPrice, maxPrice, q) */
export type ProductListQuery = NonNullable<paths['/shop/products']['get']['parameters']['query']>

/** The options GET /admin/orders accepts (page, limit, status) */
export type AdminOrderListQuery = NonNullable<paths['/admin/orders']['get']['parameters']['query']>

/** The options GET /admin/products accepts: the shop's, plus isPublished ('true' | 'false') */
export type AdminProductListQuery = NonNullable<
  paths['/admin/products']['get']['parameters']['query']
>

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
    // Under 'products' on purpose: a products:changed event refreshes the admin lists too
    admin: ['products', 'admin'] as const,
    adminLists: ['products', 'admin', 'list'] as const,
    adminList: (query: AdminProductListQuery) => ['products', 'admin', 'list', query] as const,
    adminDetail: (id: number) => ['products', 'admin', 'detail', id] as const,
  },
  me: ['me'] as const,
  // Everything else admin-only lives under 'admin', so logout can drop it all at once
  admin: ['admin'] as const,
  adminUsers: ['admin', 'users'] as const,
  adminUserList: (query: object) => ['admin', 'users', 'list', query] as const,
  adminUser: (id: number) => ['admin', 'users', 'detail', id] as const,
  adminOrders: ['admin', 'orders'] as const,
  adminOrderList: (query: AdminOrderListQuery) => ['admin', 'orders', query] as const,
  adminStats: ['admin', 'stats'] as const,
  cart: ['cart'] as const,
  orders: ['orders'] as const,
  orderList: (query: object) => ['orders', 'list', query] as const,
  order: (id: number) => ['orders', 'detail', id] as const,
}
