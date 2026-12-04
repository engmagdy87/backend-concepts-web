import { useSearchParams } from 'react-router'
import type { AdminProductListQuery } from '@/api/queryKeys'
import { SEARCH_MAX_LENGTH } from '@/features/catalog/catalogParams'

export type AdminSort =
  'newest' | 'oldest' | 'price-asc' | 'price-desc' | 'title-asc' | 'title-desc'
export type StatusFilter = 'all' | 'published' | 'draft'

/** Admins mostly look for what they just added, so the newest product comes first */
export const adminSortOptions: { value: AdminSort; label: string; query: AdminProductListQuery }[] =
  [
    { value: 'newest', label: 'Newest first', query: { sort: 'id', order: 'desc' } },
    { value: 'oldest', label: 'Oldest first', query: { sort: 'id', order: 'asc' } },
    { value: 'price-asc', label: 'Price: low to high', query: { sort: 'price', order: 'asc' } },
    { value: 'price-desc', label: 'Price: high to low', query: { sort: 'price', order: 'desc' } },
    { value: 'title-asc', label: 'Name: A to Z', query: { sort: 'title', order: 'asc' } },
    { value: 'title-desc', label: 'Name: Z to A', query: { sort: 'title', order: 'desc' } },
  ]

export const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
]

export type AdminProductParams = { page: number; sort: AdminSort; status: StatusFilter; q?: string }

/** Defaults are left out of the address, so /admin/products stays short */
const defaults = { sort: 'newest', status: 'all' }

function readParams(searchParams: URLSearchParams): AdminProductParams {
  const page = Number(searchParams.get('page'))
  const sort = searchParams.get('sort') as AdminSort
  const status = searchParams.get('status') as StatusFilter
  const q = searchParams.get('q')?.trim().slice(0, SEARCH_MAX_LENGTH)
  return {
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    sort: adminSortOptions.some((o) => o.value === sort) ? sort : 'newest',
    status: statusOptions.some((o) => o.value === status) ? status : 'all',
    q: q || undefined,
  }
}

export function toAdminProductQuery(
  params: AdminProductParams,
  limit: number,
): AdminProductListQuery {
  return {
    page: params.page,
    limit,
    ...adminSortOptions.find((o) => o.value === params.sort)?.query,
    // The API takes the text 'true' / 'false' (it's a query string), not a boolean
    ...(params.status !== 'all' && {
      isPublished: params.status === 'published' ? 'true' : 'false',
    }),
    ...(params.q && { q: params.q }),
  }
}

/** Same idea as the shop's useCatalogParams: the list options live in the address */
export function useAdminProductParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = readParams(searchParams)

  function update(
    changes: Partial<Omit<AdminProductParams, 'page'>>,
    { replace = false }: { replace?: boolean } = {},
  ) {
    const next = new URLSearchParams(searchParams)
    next.delete('page')
    for (const [key, value] of Object.entries(changes)) {
      const isDefault = defaults[key as keyof typeof defaults] === value
      if (value === undefined || value === '' || isDefault) next.delete(key)
      else next.set(key, String(value))
    }
    setSearchParams(next, { replace })
  }

  return { params, update }
}
