import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys, type AdminProductListQuery } from '@/api/queryKeys'
import type { PageMeta, Product } from '@/api/schema'

/** What the form sends: POST and PUT take the same four fields (the photo is separate) */
export type ProductBody = Pick<Product, 'title' | 'price' | 'description' | 'isPublished'>
import { showToast } from '@/components/toast'

type ProductPage = { data: Product[]; meta: PageMeta }

/** One page of every product, drafts included (admins only: anyone else gets 403) */
export function useAdminProducts(query: AdminProductListQuery) {
  return useQuery({
    queryKey: queryKeys.products.adminList(query),
    queryFn: () => unwrap(api.GET('/admin/products', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

/** How many products (all, published or drafts): one row is enough, the total is in `meta` */
export function useAdminProductCount(isPublished?: 'true' | 'false') {
  const query: AdminProductListQuery = { page: 1, limit: 1, ...(isPublished && { isPublished }) }
  return useQuery({
    queryKey: queryKeys.products.adminList(query),
    queryFn: () => unwrap(api.GET('/admin/products', { params: { query } })),
    select: (page) => page.meta.totalItems,
  })
}

/**
 * Publish or hide a product. The API only has PUT (replace the whole product), so the other
 * fields are sent back as they are. The switch flips at once (optimistic) in every admin list;
 * if the server refuses, it flips back and a message says why.
 */
export function useSetPublished(product: Product) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (isPublished: boolean) =>
      unwrap(
        api.PUT('/admin/products/{id}', {
          params: { path: { id: product.id } },
          body: {
            title: product.title,
            price: product.price,
            description: product.description,
            isPublished,
          },
        }),
      ),
    onMutate: async (isPublished) => {
      // A list request already on its way would overwrite the flip with the old value
      await queryClient.cancelQueries({ queryKey: queryKeys.products.adminLists })
      const previous = queryClient.getQueriesData<ProductPage>({
        queryKey: queryKeys.products.adminLists,
      })
      queryClient.setQueriesData<ProductPage>(
        { queryKey: queryKeys.products.adminLists },
        (page) =>
          page
            ? {
                ...page,
                data: page.data.map((p) => (p.id === product.id ? { ...p, isPublished } : p)),
              }
            : page,
      )
      return { previous }
    },
    onError: (error, isPublished, context) => {
      context?.previous.forEach(([key, page]) => queryClient.setQueryData(key, page))
      showToast({
        tone: 'error',
        title: `Couldn't ${isPublished ? 'publish' : 'hide'} “${product.title}”`,
        text: error.message,
      })
    },
    // Hiding takes a product out of the shop, so it gets a way back instead of an "Are you
    // sure?" popup: it's one tap to undo, and a popup on every switch would be clicked blindly
    onSuccess: (_, isPublished) => {
      if (isPublished) return
      showToast({
        tone: 'info',
        title: `“${product.title}” is hidden from the shop`,
        action: { label: 'Undo', onClick: () => mutation.mutate(true) },
      })
    },
    // Counts, the drafts filter and the shop itself all change
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  })
  return mutation
}

/** One product for the edit form, drafts included */
export function useAdminProduct(id: number) {
  return useQuery({
    queryKey: queryKeys.products.adminDetail(id),
    queryFn: () => unwrap(api.GET('/admin/products/{id}', { params: { path: { id } } })),
    select: (response) => response.data,
  })
}

/** Add (no id) or update (id) a product. Afterwards every product list and page is old */
export function useSaveProduct(id?: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ProductBody) =>
      id === undefined
        ? unwrap(api.POST('/admin/products', { body }))
        : unwrap(api.PUT('/admin/products/{id}', { params: { path: { id } }, body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  })
}
