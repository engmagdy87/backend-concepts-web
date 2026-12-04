import { LoaderCircle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Product } from '@/api/schema'
import { useDeleteProduct } from '@/features/admin/useAdminProducts'

/** idle: the bin; asking: "Delete for good?"; kept: the bin again, with focus back on it */
export type DeleteStage = 'idle' | 'asking' | 'kept'

type DeleteProductButtonProps = {
  product: Product
  /** After the server confirms, e.g. leave the edit page */
  onDeleted?: () => void
  /** Bin icon only (table rows); the label is still read out */
  compact?: boolean
  /**
   * Optional: the stage, held by the parent. A table row needs it, because while asking the
   * row swaps its last cells for one wide cell (so the question never stretches a column)
   */
  stage?: DeleteStage
  onStageChange?: (stage: DeleteStage) => void
}

/**
 * Two steps on purpose, like Clear cart: a delete can't be undone. The question replaces the
 * button in place, and focus lands on "Keep", so a stray Enter keeps the product.
 */
export function DeleteProductButton({
  product,
  onDeleted,
  compact = false,
  stage: stageProp,
  onStageChange,
}: DeleteProductButtonProps) {
  const [ownStage, setOwnStage] = useState<DeleteStage>('idle')
  const stage = stageProp ?? ownStage
  const setStage = onStageChange ?? setOwnStage
  const remove = useDeleteProduct(product)

  if (stage !== 'asking') {
    return (
      <button
        type="button"
        // After "Keep", focus returns here instead of getting lost
        autoFocus={stage === 'kept'}
        onClick={() => setStage('asking')}
        aria-label={compact ? `Delete ${product.title}` : undefined}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium text-danger hover:bg-page"
      >
        <Trash2 className="size-4" aria-hidden="true" />
        {!compact && 'Delete product'}
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-label={`Delete ${product.title}?`}
      className="flex w-full flex-wrap items-center gap-2 rounded-lg border border-danger bg-surface p-2 md:inline-flex md:w-auto md:flex-nowrap md:whitespace-nowrap"
    >
      <p className="px-1 text-sm font-medium text-ink">Delete for good?</p>
      <button
        type="button"
        disabled={remove.isPending}
        onClick={() =>
          remove.mutate(undefined, {
            onSuccess: () => onDeleted?.(),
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
