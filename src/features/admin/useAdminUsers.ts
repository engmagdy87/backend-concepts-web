import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'

/** Every user (the API has no pages for this list yet; fine for a small shop) */
export function useAdminUsers() {
  return useQuery({
    queryKey: queryKeys.adminUsers,
    queryFn: () => unwrap(api.GET('/admin/users')),
    select: (response) => response.data,
  })
}
