import { LoaderCircle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { DeleteStage } from '@/features/admin/DeleteProductButton'
import { useDeleteUser } from '@/features/admin/useAdminUsers'
import type { AdminUser } from '@/features/admin/usersApi'

type DeleteUserButtonProps = {
  user: AdminUser
  onDeleted?: () => void
  compact?: boolean
  stage?: DeleteStage
  onStageChange?: (stage: DeleteStage) => void
}

/** Same two steps as deleting a product: the question replaces the button, focus on "Keep" */
export function DeleteUserButton({
  user,
  onDeleted,
  compact = false,
  stage: stageProp,
  onStageChange,
}: DeleteUserButtonProps) {
  const [ownStage, setOwnStage] = useState<DeleteStage>('idle')
  const stage = stageProp ?? ownStage
  const setStage = onStageChange ?? setOwnStage
  const remove = useDeleteUser(user)
  const name = `${user.firstName} ${user.lastName}`

  if (stage !== 'asking') {
    return (
      <button
        type="button"
        autoFocus={stage === 'kept'}
        onClick={() => setStage('asking')}
        aria-label={compact ? `Delete ${name}` : undefined}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium text-danger hover:bg-page"
      >
        <Trash2 className="size-4" aria-hidden="true" />
        {!compact && 'Delete user'}
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-label={`Delete ${name}?`}
      className="flex w-full flex-wrap items-center gap-2 rounded-lg border border-danger bg-surface p-2 md:inline-flex md:w-auto md:flex-nowrap md:whitespace-nowrap"
    >
      <p className="px-1 text-sm font-medium text-ink">Delete for good?</p>
      <button
        type="button"
        disabled={remove.isPending}
        onClick={() =>
          remove.mutate(undefined, {
            onSuccess: () => onDeleted?.(),
            // The toast says why (e.g. last admin); put the bin back
            onError: () => setStage('idle'),
          })
        }
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-danger px-3 text-sm font-semibold text-on-danger disabled:cursor-wait"
      >
        {remove.isPending && (
          <LoaderCircle
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        )}
        {remove.isPending ? 'Deleting…' : 'Delete'}
      </button>
      <button
        type="button"
        autoFocus
        disabled={remove.isPending}
        onClick={() => setStage('kept')}
        className="min-h-11 rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:bg-page"
      >
        Keep
      </button>
    </div>
  )
}
