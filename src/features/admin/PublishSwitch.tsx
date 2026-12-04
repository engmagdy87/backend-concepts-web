import type { Product } from '@/api/schema'
import { useSetPublished } from '@/features/admin/useAdminProducts'

/**
 * Published ↔ Draft in one tap. A real switch for screen readers (role="switch", on/off), named
 * after the product so a list of them makes sense. Locked while its own change is saving.
 */
export function PublishSwitch({ product }: { product: Product }) {
  const setPublished = useSetPublished(product)
  const on = product.isPublished

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Show “${product.title}” in the shop`}
      disabled={setPublished.isPending}
      onClick={() => setPublished.mutate(!on)}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg pr-2 font-medium disabled:opacity-60"
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 transition-colors motion-reduce:transition-none ${
          on ? 'border-success bg-success' : 'border-muted bg-surface'
        }`}
        aria-hidden="true"
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full transition-transform motion-reduce:transition-none ${
            on ? 'translate-x-5.5 bg-white' : 'translate-x-0.5 bg-muted'
          }`}
        />
      </span>
      <span className={`w-20 text-left ${on ? 'text-ink' : 'text-muted'}`} aria-hidden="true">
        {on ? 'Published' : 'Draft'}
      </span>
    </button>
  )
}
