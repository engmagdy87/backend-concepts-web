import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ErrorState } from '@/components/ErrorState'
import { FilterTabs } from '@/components/FilterTabs'
import { Pagination } from '@/components/Pagination'
import { SortSelect } from '@/components/SortSelect'
import {
  roleOptions,
  toAdminUserQuery,
  useAdminUserParams,
  userSortOptions,
} from '@/features/admin/adminUserParams'
import type { DeleteStage } from '@/features/admin/DeleteProductButton'
import { DeleteUserButton } from '@/features/admin/DeleteUserButton'
import { RoleSelect } from '@/features/admin/RoleSelect'
import { useAdminUsers } from '@/features/admin/useAdminUsers'
import { useForbidden } from '@/features/admin/useForbidden'
import type { AdminUser } from '@/features/admin/usersApi'
import { useMe } from '@/features/auth/useAuth'
import { SearchBox } from '@/features/catalog/SearchBox'
import { formatDateTime } from '@/lib/format'
import { AdminOnlyPage } from '@/pages/AdminOnlyPage'

const PAGE_SIZE = 20

/** Every user: search, role filter, sort, pages; change a role or delete from the list */
export function AdminUsersPage() {
  const { params, update } = useAdminUserParams()
  const [, setSearchParams] = useSearchParams()
  const users = useAdminUsers(toAdminUserQuery(params, PAGE_SIZE))
  const myId = useMe()?.id
  const loadingNewList = users.isPending || users.isPlaceholderData
  const filtered = params.q !== undefined || params.role !== 'all'
  const forbidden = useForbidden(users.error)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [params.page])

  // The last user of the last page was deleted: step back to the page that now exists
  const lastPage = users.data?.meta.lastPage
  useEffect(() => {
    if (lastPage !== undefined && !users.isPlaceholderData && params.page > Math.max(lastPage, 1)) {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (lastPage <= 1) next.delete('page')
          else next.set('page', String(lastPage))
          return next
        },
        { replace: true },
      )
    }
  }, [lastPage, users.isPlaceholderData, params.page, setSearchParams])

  if (forbidden) return <AdminOnlyPage />

  return (
    <section className="space-y-6">
      <title>Users · Admin · Nimble</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Users</h1>
        <Link
          to="/admin/users/new"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
        >
          <Plus className="size-4" aria-hidden="true" />
          New user
        </Link>
      </div>
      {users.data && (
        <p className="-mt-4 text-muted" aria-live="polite">
          {users.data.meta.totalItems} {users.data.meta.totalItems === 1 ? 'user' : 'users'}
          {params.q && ` for “${params.q}”`}
        </p>
      )}

      <div className="space-y-4">
        <SearchBox
          label="Search name or email"
          value={params.q ?? ''}
          onSearch={(q, options) => update({ q }, options)}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs
            label="Show"
            value={params.role}
            options={roleOptions}
            onChange={(role) => update({ role })}
          />
          <SortSelect
            value={params.sort}
            options={userSortOptions}
            onChange={(sort) => update({ sort })}
          />
        </div>
      </div>

      <p className="sr-only" role="status">
        {loadingNewList ? 'Loading users…' : ''}
      </p>

      {loadingNewList ? (
        <ListSkeleton />
      ) : users.isError ? (
        <ErrorState message={users.error.message} onRetry={() => users.refetch()} />
      ) : users.data.data.length === 0 ? (
        <div className="space-y-4 rounded-xl border border-line bg-surface py-12 text-center">
          <p className="text-muted">
            {params.page > 1
              ? 'No users on this page.'
              : filtered
                ? 'No users match.'
                : 'No users yet.'}
          </p>
          {params.page > 1 ? (
            <button
              type="button"
              onClick={() => update({})}
              className="min-h-11 font-semibold text-primary underline underline-offset-4"
            >
              Go to the first page
            </button>
          ) : (
            filtered && (
              <button
                type="button"
                onClick={() => update({ q: undefined, role: 'all' })}
                className="min-h-11 font-semibold text-primary underline underline-offset-4"
              >
                Show all users
              </button>
            )
          )}
        </div>
      ) : (
        <>
          <UserTable users={users.data.data} myId={myId} />
          <UserCards users={users.data.data} myId={myId} />
          <Pagination meta={users.data.meta} />
        </>
      )}
    </section>
  )
}

function EditLink({ user }: { user: AdminUser }) {
  return (
    <Link
      to={`/admin/users/${user.id}`}
      aria-label={`Edit ${user.firstName} ${user.lastName}`}
      className="block truncate font-semibold text-primary hover:underline"
    >
      {user.firstName} {user.lastName}
    </Link>
  )
}

function YouBadge() {
  return (
    <span className="ml-2 rounded-full bg-page px-2 py-0.5 text-xs font-semibold text-muted">
      You
    </span>
  )
}

/** Tablets and up: a real table */
function UserTable({ users, myId }: { users: AdminUser[]; myId: number | undefined }) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
      <table className="w-full text-left">
        <caption className="sr-only">Users</caption>
        <thead className="bg-page text-sm text-muted">
          <tr>
            {/* w-full: the User column takes the spare width; the others fit their content */}
            <th scope="col" className="w-[50%] px-4 py-3 font-semibold">
              User
            </th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
              Role
            </th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
              Joined
            </th>
            <th scope="col" className="w-0 px-4 py-3">
              <span className="sr-only">Delete</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => (
            <UserRow key={user.id} user={user} isSelf={user.id === myId} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** While asking "Delete for good?", role, date and bin merge into one cell (no column grows) */
function UserRow({ user, isSelf }: { user: AdminUser; isSelf: boolean }) {
  const [stage, setStage] = useState<DeleteStage>('idle')
  const asking = stage === 'asking'
  return (
    <tr>
      <td className="max-w-0 px-4 py-3">
        <div className="flex items-center">
          <div className="min-w-0">
            <EditLink user={user} />
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          {isSelf && <YouBadge />}
        </div>
      </td>
      {asking ? (
        <td colSpan={3} className="px-4 py-3 text-right">
          <DeleteUserButton user={user} compact stage={stage} onStageChange={setStage} />
        </td>
      ) : (
        <>
          <td className="px-4 py-3">
            <RoleSelect user={user} isSelf={isSelf} />
          </td>
          <td className="px-4 py-3 text-sm whitespace-nowrap text-muted">
            {formatDateTime(user.createdAt)}
          </td>
          <td className="px-4 py-3 text-right">
            {!isSelf && (
              <DeleteUserButton user={user} compact stage={stage} onStageChange={setStage} />
            )}
          </td>
        </>
      )}
    </tr>
  )
}

/** Phones: one card per user */
function UserCards({ users, myId }: { users: AdminUser[]; myId: number | undefined }) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface md:hidden">
      {users.map((user) => {
        const isSelf = user.id === myId
        return (
          <li key={user.id} className="flex flex-wrap items-center gap-3 p-3">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="min-w-0">
                <div className="flex items-center">
                  <EditLink user={user} />
                  {isSelf && <YouBadge />}
                </div>
                <p className="truncate text-sm text-muted">{user.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <RoleSelect user={user} isSelf={isSelf} />
                <span className="text-sm text-muted">{formatDateTime(user.createdAt)}</span>
              </div>
            </div>
            {!isSelf && <DeleteUserButton user={user} compact />}
          </li>
        )
      })}
    </ul>
  )
}

function ListSkeleton() {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface" aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="space-y-2 p-3 md:px-4" aria-hidden="true">
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-3 w-1/2 rounded" />
        </li>
      ))}
    </ul>
  )
}
