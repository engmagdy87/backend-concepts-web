import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { z } from 'zod'
import { ApiError } from '@/api/errors'
import type { Product } from '@/api/schema'
import { ErrorState } from '@/components/ErrorState'
import { inputClass, primaryButtonClass } from '@/components/form'
import { FormField } from '@/components/FormField'
import { showToast } from '@/components/toast'
import { FormAlert } from '@/features/auth/FormAlert'
import { DeleteProductButton } from '@/features/admin/DeleteProductButton'
import { ImagePicker } from '@/features/admin/ImagePicker'
import { useAdminProduct, useSaveProduct } from '@/features/admin/useAdminProducts'
import { useForbidden } from '@/features/admin/useForbidden'
import { AdminOnlyPage } from '@/pages/AdminOnlyPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

// The backend's rules (title 1–255, price ≥ 0, description required), plus whole cents for
// the price: the shop shows money with 2 decimals, so 9.999 would be a surprise later
const productSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(255, 'Use at most 255 characters.'),
  // Kept as text while typing (an empty box is "", not 0), turned into a number on save
  price: z
    .string()
    .trim()
    .min(1, 'Enter a price.')
    .regex(/^\d+(\.\d{1,2})?$/, 'Use a number like 19 or 19.99 (no currency sign).'),
  description: z.string().trim().min(1, 'Enter a description.'),
  isPublished: z.boolean(),
})
type ProductForm = z.infer<typeof productSchema>
const fields = ['title', 'price', 'description', 'isPublished'] as const

const emptyForm: ProductForm = { title: '', price: '', description: '', isPublished: false }

/** Sent along when "add" saved the product but not its photo: the edit page picks up from there */
type PhotoRetry = { image: File; imageError: string }

/** /admin/products/new and /admin/products/:id: the same form, empty or filled in */
export function AdminProductFormPage() {
  const { id: idParam } = useParams()
  const isNew = idParam === undefined
  const id = Number(idParam)

  if (!isNew && !(Number.isInteger(id) && id > 0)) return <NotFoundPage />
  return isNew ? <ProductEditor /> : <EditExisting id={id} />
}

function EditExisting({ id }: { id: number }) {
  const product = useAdminProduct(id)
  const retry = (useLocation().state as PhotoRetry | null) ?? undefined
  const forbidden = useForbidden(product.error)

  if (forbidden) return <AdminOnlyPage />
  if (product.isError) {
    if (product.error instanceof ApiError && product.error.status === 404) return <NotFoundPage />
    return <ErrorState message={product.error.message} onRetry={() => product.refetch()} />
  }
  if (!product.data) return <FormSkeleton />
  // key: opening another product starts a fresh form
  return <ProductEditor key={id} product={product.data} retry={retry} />
}

function ProductEditor({ product, retry }: { product?: Product; retry?: PhotoRetry }) {
  const navigate = useNavigate()
  const save = useSaveProduct(product?.id)
  // The picked photo lives outside react-hook-form: it's a File, uploaded after the fields
  const [image, setImage] = useState<File | null>(retry?.image ?? null)
  const [imageError, setImageError] = useState<string | null>(retry?.imageError ?? null)
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    // Errors show after leaving a field, then update while fixing it
    mode: 'onTouched',
    defaultValues: product
      ? {
          title: product.title,
          price: product.price.toFixed(2),
          description: product.description,
          isPublished: product.isPublished,
        }
      : emptyForm,
  })

  // Closing the tab or reloading with unsaved changes: the browser asks first.
  // (Links inside the app aren't covered: that needs React Router's data mode, see LEARNING)
  const unsaved = isDirty || image !== null
  useEffect(() => {
    if (!unsaved) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [unsaved])

  const onSubmit = handleSubmit((values) =>
    save.mutate(
      { body: { ...values, price: Number(values.price) }, image },
      {
        onSuccess: ({ product: saved, imageError: photoFailed }) => {
          if (photoFailed && image) {
            // The fields are saved; only the photo is left. Keep it picked so Save tries again
            setImageError(photoFailed)
            if (product) {
              reset(values)
            } else {
              navigate(`/admin/products/${saved.id}`, {
                replace: true,
                state: { image, imageError: photoFailed } satisfies PhotoRetry,
              })
            }
            return
          }
          showToast({
            title: product ? `Saved “${saved.title}”` : `Added “${saved.title}”`,
            text: saved.isPublished ? 'It is in the shop.' : 'It is a draft: only admins see it.',
            link: { to: `/admin/products/${saved.id}`, label: 'Edit again' },
          })
          navigate('/admin/products')
        },
        onError: (error) => {
          if (!(error instanceof ApiError)) return
          // 400: the backend's field problems go next to their fields
          for (const [field, messages] of Object.entries(error.fieldErrors)) {
            if ((fields as readonly string[]).includes(field)) {
              setError(field as (typeof fields)[number], { message: messages[0] })
            }
          }
        },
      },
    ),
  )

  const error = save.error
  const formError =
    error instanceof ApiError
      ? Object.keys(error.fieldErrors).length > 0
        ? null // shown next to the fields
        : error.status === 404
          ? 'This product was deleted in the meantime. Go back to the list.'
          : error.message
      : error
        ? 'Something went wrong. Please try again.'
        : null
  const title = product ? `Edit “${product.title}”` : 'New product'

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <title>{`${product ? 'Edit product' : 'New product'} · Admin · Nimble`}</title>
      <div className="space-y-2">
        <Link
          to="/admin/products"
          className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All products
        </Link>
        <h1 className="text-3xl font-bold break-words">{title}</h1>
        {product && <p className="text-muted">#{product.id}</p>}
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-line bg-surface p-4 sm:p-6"
      >
        {formError && <FormAlert>{formError}</FormAlert>}
        {imageError && image && (
          <FormAlert>
            {product
              ? `“${product.title}” is saved, but its photo didn't upload. Save again to retry, or remove the photo.`
              : null}
          </FormAlert>
        )}

        <FormField id="product-title" label="Title" error={errors.title?.message}>
          {(field) => <input {...field} className={inputClass} {...register('title')} />}
        </FormField>

        <FormField
          id="product-price"
          label="Price (USD)"
          hint="For example 19.99"
          error={errors.price?.message}
        >
          {(field) => (
            <input
              {...field}
              inputMode="decimal"
              autoComplete="off"
              className={`${inputClass} max-w-48 tabular-nums`}
              {...register('price')}
            />
          )}
        </FormField>

        <FormField id="product-description" label="Description" error={errors.description?.message}>
          {(field) => (
            <textarea
              {...field}
              rows={6}
              className={`${inputClass} py-2 leading-relaxed`}
              {...register('description')}
            />
          )}
        </FormField>

        <ImagePicker
          currentUrl={product?.imageUrl ?? null}
          file={image}
          onFileChange={(file) => {
            setImage(file)
            setImageError(null)
          }}
          uploadError={imageError}
        />

        <div className="space-y-1">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium text-ink">
            <input
              type="checkbox"
              className="size-5 accent-[var(--color-primary)]"
              aria-describedby="product-published-hint"
              {...register('isPublished')}
            />
            Show in the shop
          </label>
          <p id="product-published-hint" className="text-sm text-muted">
            Leave it off to save a draft: only admins see drafts.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Link
            to="/admin/products"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-5 font-semibold text-ink hover:bg-page"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={save.isPending}
            className={`${primaryButtonClass} sm:w-auto`}
          >
            {save.isPending && (
              <LoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {save.isPending ? 'Saving…' : product ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </form>

      {product && (
        <section
          aria-labelledby="delete-heading"
          className="space-y-2 rounded-xl border border-line bg-surface p-4 sm:p-6"
        >
          <h2 id="delete-heading" className="font-semibold">
            Delete this product
          </h2>
          <p className="text-sm text-muted">
            It leaves the shop and every cart. Past orders keep their own copy of the title and
            price.
          </p>
          <DeleteProductButton
            product={product}
            onDeleted={() => navigate('/admin/products', { replace: true })}
          />
        </section>
      )}
    </section>
  )
}

function FormSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-6" aria-busy="true">
      <div className="skeleton h-9 w-2/3 rounded" />
      <div className="space-y-5 rounded-xl border border-line bg-surface p-6" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton h-4 w-24 rounded" />
            <div className={`skeleton rounded-lg ${i === 2 ? 'h-36' : 'h-11'}`} />
          </div>
        ))}
      </div>
    </div>
  )
}
