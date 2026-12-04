import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import { showToast } from '@/components/toast'
import {
  usersApi,
  userErrorMessage,
  type AdminUser,
  type AdminUserListQuery,
  type CreateUserBody,
  type UpdateUserBody,
  type UserRole,
} from '@/features/admin/usersApi'

/** One page of users: pages, search, role filter and sort are the server's */
export function useAdminUsers(query: AdminUserListQuery) {
  return useQuery({
    queryKey: queryKeys.adminUserList(query),
    queryFn: () => unwrap(usersApi.GET('/admin/users', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

/** How many users (all, or one role): one row is enough, the total is in `meta` */
export function useAdminUserCount(role?: UserRole) {
  const query: AdminUserListQuery = { page: 1, limit: 1, ...(role && { role }) }
  return useQuery({
    queryKey: queryKeys.adminUserList(query),
    queryFn: () => unwrap(usersApi.GET('/admin/users', { params: { query } })),
    select: (page) => page.meta.totalItems,
  })
}

export function useAdminUser(id: number) {
  return useQuery({
    queryKey: queryKeys.adminUser(id),
    queryFn: () => unwrap(usersApi.GET('/admin/users/{id}', { params: { path: { id } } })),
    select: (response) => response.data,
  })
}

function refreshUsers(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({ queryKey: queryKeys.adminUsers })
}

/** Add (no id) or edit (id) a user. A password is optional when editing */
export function useSaveUser(id?: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateUserBody | UpdateUserBody) =>
      id === undefined
        ? unwrap(usersApi.POST('/admin/users', { body: body as CreateUserBody }))
        : unwrap(
            usersApi.PUT('/admin/users/{id}', {
              params: { path: { id } },
              body: body as UpdateUserBody,
            }),
          ),
    onSuccess: () => refreshUsers(queryClient),
  })
}

export function useChangeRole(user: AdminUser) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (role: UserRole) =>
      unwrap(
        usersApi.PATCH('/admin/users/{id}/role', {
          params: { path: { id: user.id } },
          body: { role },
        }),
      ),
    onSuccess: (response) =>
      showToast({
        title: `${user.firstName} ${user.lastName} is now ${response.data.role === 'admin' ? 'an admin' : 'a customer'}`,
      }),
    onError: (error) =>
      showToast({
        tone: 'error',
        title: `Couldn't change the role`,
        text: userErrorMessage(error),
      }),
    onSettled: () => refreshUsers(queryClient),
  })
}

/** Delete a user. Their orders stay (shown as "Deleted user"). No undo, hence the confirm step */
export function useDeleteUser(user: AdminUser) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () =>
      unwrap(usersApi.DELETE('/admin/users/{id}', { params: { path: { id: user.id } } })),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.adminUser(user.id) })
      showToast({ title: `Deleted ${user.firstName} ${user.lastName}` })
      // Their orders now show "Deleted user"
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders })
    },
    onError: (error) =>
      showToast({
        tone: 'error',
        title: `Couldn't delete ${user.firstName} ${user.lastName}`,
        text: userErrorMessage(error),
      }),
    onSettled: () => refreshUsers(queryClient),
  })
}
