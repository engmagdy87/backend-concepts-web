import { ChevronDown } from 'lucide-react'
import { useChangeRole } from '@/features/admin/useAdminUsers'
import type { AdminUser, UserRole } from '@/features/admin/usersApi'

/**
 * A native select that changes the role at once. Your own role is locked (the server refuses
 * it too: CANNOT_CHANGE_OWN_ROLE). If the server refuses, a toast says why and the list
 * refetches, so the select shows the real role again.
 */
export function RoleSelect({ user, isSelf }: { user: AdminUser; isSelf: boolean }) {
  const change = useChangeRole(user)
  return (
    <span className="relative inline-block">
      <select
        aria-label={`Role of ${user.firstName} ${user.lastName}`}
        value={user.role}
        disabled={isSelf || change.isPending}
        title={isSelf ? "You can't change your own role" : undefined}
        onChange={(event) => change.mutate(event.target.value as UserRole)}
        className="min-h-11 appearance-none rounded-lg border border-muted bg-surface py-2 pr-9 pl-3 font-medium text-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        <option value="customer">Customer</option>
        <option value="admin">Admin</option>
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </span>
  )
}
