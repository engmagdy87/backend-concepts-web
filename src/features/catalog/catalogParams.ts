import { useSearchParams } from 'react-router'
import type { ProductListQuery } from '@/api/queryKeys'

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'title-asc' | 'title-desc'

/** What the user picks → what the API understands (sort + order) */
export const sortOptions: { value: SortOption; label: string; query: ProductListQuery }[] = [
  { value: 'featured', label: 'Featured', query: {} },
  { value: 'price-asc', label: 'Price: low to high', query: { sort: 'price', order: 'asc' } },
  { value: 'price-desc', label: 'Price: high to low', query: { sort: 'price', order: 'desc' } },
  { value: 'title-asc', label: 'Name: A to Z', query: { sort: 'title', order: 'asc' } },
  { value: 'title-desc', label: 'Name: Z to A', query: { sort: 'title', order: 'desc' } },
]

export type CatalogParams = {
  page: number
  sort: SortOption
  minPrice?: number
  maxPrice?: number
  /** Search text (title or description), trimmed; the API allows up to 100 characters */
  q?: string
}

export const SEARCH_MAX_LENGTH = 100

/** "12.5" → 12.5; empty, "abc" or negative → undefined (people edit URLs; be forgiving) */
function readPrice(value: string | null): number | undefined {
  if (value === null || value.trim() === '') return undefined
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

function readParams(searchParams: URLSearchParams): CatalogParams {
  const page = Number(searchParams.get('page'))
  const sort = searchParams.get('sort') as SortOption
  const minPrice = readPrice(searchParams.get('minPrice'))
  let maxPrice = readPrice(searchParams.get('maxPrice'))
  // The API rejects min > max (400); drop the max instead of showing an error
  if (minPrice !== undefined && maxPrice !== undefined && maxPrice < minPrice) maxPrice = undefined
  const q = searchParams.get('q')?.trim().slice(0, SEARCH_MAX_LENGTH)
  return {
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    sort: sortOptions.some((o) => o.value === sort) ? sort : 'featured',
    minPrice,
    maxPrice,
    q: q || undefined,
  }
}

/** The API query for these options */
export function toProductQuery(params: CatalogParams, limit: number): ProductListQuery {
  return {
    page: params.page,
    limit,
    ...sortOptions.find((o) => o.value === params.sort)?.query,
    ...(params.minPrice !== undefined && { minPrice: params.minPrice }),
    ...(params.maxPrice !== undefined && { maxPrice: params.maxPrice }),
    ...(params.q && { q: params.q }),
  }
}

/**
 * The shop's list options live in the address (?page=2&sort=price-asc&minPrice=10), so links,
 * refresh and Back all work. `update` changes some of them and goes back to page 1, because
 * page 3 of the old list means nothing in the new one. `replace: true` swaps the current
 * history entry instead of adding one (typing a search shouldn't fill the Back button).
 */
export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = readParams(searchParams)

  function update(
    changes: Partial<Omit<CatalogParams, 'page'>>,
    { replace = false }: { replace?: boolean } = {},
  ) {
    const next = new URLSearchParams(searchParams)
    next.delete('page')
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined || value === '' || value === 'featured') next.delete(key)
      else next.set(key, String(value))
    }
    setSearchParams(next, { replace })
  }

  const hasFilters = params.minPrice !== undefined || params.maxPrice !== undefined

  return { params, update, hasFilters }
}
