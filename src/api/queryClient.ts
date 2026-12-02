import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/errors'

/**
 * TanStack Query keeps server data in a cache: loading and error states, no double requests,
 * fresh data when you come back to the tab.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data counts as fresh for 30 s: moving between pages doesn't refetch every time
      staleTime: 30_000,
      // Retry only when trying again can help: network trouble (0) or a server error (5xx).
      // A 4xx (bad query, not found, not logged in) will fail the same way again.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false
        return failureCount < 2
      },
    },
  },
})
