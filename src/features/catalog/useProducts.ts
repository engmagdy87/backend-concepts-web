import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys, type ProductListQuery } from '@/api/queryKeys'

/** One page of published products. While the next page loads, the previous one stays visible. */
export function useProducts(query: ProductListQuery) {
  return useQuery({
    queryKey: queryKeys.products.list(query),
    queryFn: () => unwrap(api.GET('/shop/products', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}
