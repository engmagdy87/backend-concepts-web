import { useSearchParams } from 'react-router'
import type { AdminUserListQuery, UserRole } from '@/features/admin/usersApi'
import { SEARCH_MAX_LENGTH } from '@/features/catalog/catalogParams'

export type UserSortKey =
  'newest' | 'oldest' | 'name-asc' | 'name-desc' | 'email-asc' | 'email-desc' | 'role'
export type RoleFilter = 'all' | UserRole

export const userSortOptions: { value: UserSortKey; label: string; query: AdminUserListQuery }[] = [
  { value: 'newest', label: 'Newest first', query: { sort: 'id', order: 'desc' } },
  { value: 'oldest', label: 'Oldest first', query: { sort: 'id', order: 'asc' } },
  { value: 'name-asc', label: 'Name: A to Z', query: { sort: 'firstName', order: 'asc' } },
  { value: 'name-desc', label: 'Name: Z to A', query: { sort: 'firstName', order: 'desc' } },
  { value: 'email-asc', label: 'Email: A to Z', query: { sort: 'email', order: 'asc' } },
  { value: 'email-desc', label: 'Email: Z to A', query: { sort: 'email', order: 'desc' } },
  { value: 'role', label: 'Role', query: { sort: 'role', order: 'asc' } },
]

export const roleOptions: { value: RoleFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'customer', label: 'Customers' },
  { value: 'admin', label: 'Admins' },
]

export type AdminUserParams = {
  page: number
  sort: UserSortKey
  role: RoleFilter
  q?: string
}

const defaults = { sort: 'newest', role: 'all' }

function readParams(searchParams: URLSearchParams): AdminUserParams {
  const page = Number(searchParams.get('page'))
  const sort = searchParams.get('sort') as UserSortKey
  const role = searchParams.get('role') as RoleFilter
  const q = searchParams.get('q')?.trim().slice(0, SEARCH_MAX_LENGTH)
  return {
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    sort: userSortOptions.some((o) => o.value === sort) ? sort : 'newest',
    role: roleOptions.some((o) => o.value === role) ? role : 'all',
    q: q || undefined,
  }
}

export function toAdminUserQuery(params: AdminUserParams, limit: number): AdminUserListQuery {
  return {
    page: params.page,
    limit,
    ...userSortOptions.find((o) => o.value === params.sort)?.query,
    ...(params.role !== 'all' && { role: params.role }),
    ...(params.q && { search: params.q }),
  }
}

/** Page, search, role filter and sort live in the address (?role=admin&q=ann&page=2) */
export function useAdminUserParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = readParams(searchParams)

  function update(
    changes: Partial<Omit<AdminUserParams, 'page'>>,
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
