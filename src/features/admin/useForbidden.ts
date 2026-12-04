import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { ApiError } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'

/**
 * Did an admin request come back 403 (the role was taken away during this visit)? Then the page
 * shows "Admins only", and the role is asked for again, so the Admin link and header go away.
 */
export function useForbidden(error: Error | null): boolean {
  const queryClient = useQueryClient()
  const forbidden = error instanceof ApiError && error.status === 403
  useEffect(() => {
    if (forbidden) void queryClient.invalidateQueries({ queryKey: queryKeys.me })
  }, [forbidden, queryClient])
  return forbidden
}
