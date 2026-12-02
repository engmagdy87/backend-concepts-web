import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import type { Product } from '@/api/schema'

/**
 * One published product. If the shop list already loaded it, that copy shows at once
 * (placeholderData) while the full request runs, so opening a product feels instant.
 */
export function useProduct(id: number) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: queryKeys.products.detail(id),
    queryFn: () => unwrap(api.GET('/shop/products/{id}', { params: { path: { id } } })),
    select: (response) => response.data,
    placeholderData: () => {
      // Only the cached lists (['products', 'list', …]): other product pages hold one product,
      // not an array
      const lists = queryClient.getQueriesData<{ data: Product[] }>({
        queryKey: queryKeys.products.lists,
      })
      for (const [, list] of lists) {
        const product = Array.isArray(list?.data) ? list.data.find((p) => p.id === id) : undefined
        if (product) return { data: product }
      }
      return undefined
    },
  })
}
