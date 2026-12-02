import { Minus, Plus, Trash2 } from 'lucide-react'
import type { Ref } from 'react'

const stepButtonClass =
  'inline-flex size-11 items-center justify-center rounded-lg text-primary transition-colors hover:bg-page'

type QuantityStepperProps = {
  quantity: number
  productTitle: string
  onAdd: () => void
  onRemove: () => void
  /** The + button, for moving focus to it */
  addRef?: Ref<HTMLButtonElement>
}

/** − qty +. At 1, − becomes a bin: the next click removes the product from the cart */
export function QuantityStepper({
  quantity,
  productTitle,
  onAdd,
  onRemove,
  addRef,
}: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center rounded-lg border border-line bg-surface">
      <button
        type="button"
        className={stepButtonClass}
        aria-label={
          quantity === 1 ? `Remove ${productTitle} from cart` : `One less ${productTitle}`
        }
        onClick={onRemove}
      >
        {quantity === 1 ? (
          <Trash2 className="size-4" aria-hidden="true" />
        ) : (
          <Minus className="size-4" aria-hidden="true" />
        )}
      </button>
      {/* Read out when it changes */}
      <span className="min-w-8 text-center font-semibold text-ink" aria-live="polite">
        <span className="sr-only">Quantity </span>
        {quantity}
      </span>
      <button
        ref={addRef}
        type="button"
        className={stepButtonClass}
        aria-label={`One more ${productTitle}`}
        onClick={onAdd}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}
