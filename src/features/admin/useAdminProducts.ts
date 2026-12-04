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

/** Send a photo for a product (multipart form, field `image`). Replaces the old photo */
function uploadImage(id: number, file: File) {
  return unwrap(
    api.POST('/admin/products/{id}/image', {
      params: { path: { id } },
      // The generated type says "string" for a file; the real body is FormData
      body: { image: '' },
      bodySerializer: () => {
        const form = new FormData()
        form.append('image', file)
        return form
      },
    }),
  )
}

export type SaveInput = { body: ProductBody; image: File | null }
/** imageError: the product was saved, but its photo wasn't (the form says so and keeps the file) */
export type SaveResult = { product: Product; imageError: string | null }

/**
 * Add (no id) or update (id) a product, then upload its photo if one was picked. Two requests,
 * one click: the photo needs the product's id, so it goes second. If only the photo fails, the
 * product is still saved: the result says so instead of failing the whole save.
 */
export function useSaveProduct(id?: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ body, image }: SaveInput): Promise<SaveResult> => {
      const saved =
        id === undefined
          ? await unwrap(api.POST('/admin/products', { body }))
          : await unwrap(api.PUT('/admin/products/{id}', { params: { path: { id } }, body }))
      if (!image) return { product: saved.data, imageError: null }
      try {
        const withImage = await uploadImage(saved.data.id, image)
        return { product: withImage.data, imageError: null }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'The upload failed.'
        return { product: saved.data, imageError: message }
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  })
}

/**
 * Delete a product (and its photo file). Past orders keep their own copy of title and price,
 * so history is safe. No undo: the API can't bring it back, hence the confirm step.
 */
export function useDeleteProduct(product: Product) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () =>
      unwrap(api.DELETE('/admin/products/{id}', { params: { path: { id: product.id } } })),
    onSuccess: () => {
      // Its edit page would only refetch a 404
      queryClient.removeQueries({ queryKey: queryKeys.products.adminDetail(product.id) })
      showToast({ title: `Deleted “${product.title}”` })
    },
    onError: (error) =>
      showToast({
        tone: 'error',
        title: `Couldn't delete “${product.title}”`,
        text: error.message,
      }),
    // Lists, counts, the shop, and carts that held it
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart })
    },
  })
}
