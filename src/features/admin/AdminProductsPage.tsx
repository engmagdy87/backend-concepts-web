import { ImageOff, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { Product } from '@/api/schema'
import { ErrorState } from '@/components/ErrorState'
import { FilterTabs } from '@/components/FilterTabs'
import { Pagination } from '@/components/Pagination'
import { SortSelect } from '@/components/SortSelect'
import {
  adminSortOptions,
  statusOptions,
  toAdminProductQuery,
  useAdminProductParams,
} from '@/features/admin/adminProductParams'
import { DeleteProductButton, type DeleteStage } from '@/features/admin/DeleteProductButton'
import { PublishSwitch } from '@/features/admin/PublishSwitch'
import { useAdminProducts } from '@/features/admin/useAdminProducts'
import { useForbidden } from '@/features/admin/useForbidden'
import { SearchBox } from '@/features/catalog/SearchBox'
import { formatPrice } from '@/lib/format'
import { imageSrc } from '@/lib/images'
import { AdminOnlyPage } from '@/pages/AdminOnlyPage'

const PAGE_SIZE = 20

/** Every product, drafts included: search, Published / Drafts filter, sort and pages */
export function AdminProductsPage() {
  const { params, update } = useAdminProductParams()
  const products = useAdminProducts(toAdminProductQuery(params, PAGE_SIZE))
  const loadingNewList = products.isPending || products.isPlaceholderData
  const filtered = params.q !== undefined || params.status !== 'all'

  const forbidden = useForbidden(products.error)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [params.page])

  if (forbidden) return <AdminOnlyPage />

  return (
    <section className="space-y-6">
      <title>Products · Admin · Nimble</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Products</h1>
        <Link
          to="/admin/products/new"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
        >
          <Plus className="size-4" aria-hidden="true" />
          New product
        </Link>
      </div>
      {products.data && (
        <p className="-mt-4 text-muted" aria-live="polite">
          {products.data.meta.totalItems}{' '}
          {products.data.meta.totalItems === 1 ? 'product' : 'products'}
          {params.q && ` for “${params.q}”`}
        </p>
      )}

      <div className="space-y-4">
        <SearchBox value={params.q ?? ''} onSearch={(q, options) => update({ q }, options)} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs
            label="Show"
            value={params.status}
            options={statusOptions}
            onChange={(status) => update({ status })}
          />
          <SortSelect
            value={params.sort}
            options={adminSortOptions}
            onChange={(sort) => update({ sort })}
          />
        </div>
      </div>

      <p className="sr-only" role="status">
        {loadingNewList ? 'Loading products…' : ''}
      </p>

      {loadingNewList ? (
        <ListSkeleton />
      ) : products.isError ? (
        <ErrorState message={products.error.message} onRetry={() => products.refetch()} />
      ) : products.data.data.length === 0 ? (
        <div className="space-y-4 rounded-xl border border-line bg-surface py-12 text-center">
          <p className="text-muted">{filtered ? 'No products match.' : 'No products yet.'}</p>
          {filtered && (
            <button
              type="button"
              onClick={() => update({ q: undefined, status: 'all' })}
              className="min-h-11 font-semibold text-primary underline underline-offset-4"
            >
              Show all products
            </button>
          )}
        </div>
      ) : (
        <>
          <ProductTable products={products.data.data} />
          <ProductCards products={products.data.data} />
          <Pagination meta={products.data.meta} />
        </>
      )}
    </section>
  )
}

function Thumb({ product, size }: { product: Product; size: string }) {
  const src = imageSrc(product.imageUrl)
  return (
    // Photos have white backgrounds, so the frame stays white in both themes (like the shop)
    <div className={`${size} shrink-0 overflow-hidden rounded-lg border border-line bg-white`}>
      {src ? (
        <img src={src} alt="" loading="lazy" className="size-full object-contain p-1" />
      ) : (
        <div className="flex size-full items-center justify-center text-muted">
          <ImageOff className="size-5" aria-label="No photo" />
        </div>
      )}
    </div>
  )
}

/** Tablets and up: a real table (screen readers can move by row and column) */
function ProductTable({ products }: { products: Product[] }) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
      <table className="w-full text-left">
        <caption className="sr-only">Products</caption>
        <thead className="bg-page text-sm text-muted">
          <tr>
            <th scope="col" className="w-20 px-4 py-3 font-semibold">
              <span className="sr-only">Photo</span>
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Product
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Price
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              In the shop
            </th>
            <th scope="col" className="w-0 px-4 py-3">
              <span className="sr-only">Delete</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {products.map((product) => (
            <ProductRow key={product.id} product={product} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * One table row. While asking "Delete for good?", price, switch and bin become one cell that
 * spans their three columns: the question uses space the columns already have, so no column
 * grows and no title gets squeezed
 */
function ProductRow({ product }: { product: Product }) {
  const [stage, setStage] = useState<DeleteStage>('idle')
  const asking = stage === 'asking'
  return (
    <tr>
      <td className="px-4 py-3">
        <Thumb product={product} size="size-12" />
      </td>
      <td className="px-4 py-3">
        <EditLink product={product} />
        <p className="text-sm text-muted">#{product.id}</p>
      </td>
      {asking ? (
        <td colSpan={3} className="px-4 py-3 text-right">
          <DeleteProductButton product={product} compact stage={stage} onStageChange={setStage} />
        </td>
      ) : (
        <>
          <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
            {formatPrice(product.price)}
          </td>
          <td className="px-4 py-3">
            <PublishSwitch product={product} />
          </td>
          <td className="px-4 py-3 text-right">
            <DeleteProductButton product={product} compact stage={stage} onStageChange={setStage} />
          </td>
        </>
      )}
    </tr>
  )
}

/** Phones: one card per product (a 4-column table doesn't fit 360 px) */
function ProductCards({ products }: { products: Product[] }) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface md:hidden">
      {products.map((product) => (
        <li key={product.id} className="flex flex-wrap items-center gap-3 p-3">
          <Thumb product={product} size="size-14" />
          <div className="min-w-0 flex-1 space-y-1">
            <EditLink product={product} className="block truncate" />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="tabular-nums">{formatPrice(product.price)}</span>
              <PublishSwitch product={product} />
              <span className="text-sm text-muted">#{product.id}</span>
            </div>
          </div>
          <DeleteProductButton product={product} compact />
        </li>
      ))}
    </ul>
  )
}

/** The title opens the edit form (the label says so for screen readers) */
function EditLink({ product, className = '' }: { product: Product; className?: string }) {
  return (
    <Link
      to={`/admin/products/${product.id}`}
      aria-label={`Edit ${product.title}`}
      className={`font-semibold text-primary hover:underline ${className}`}
    >
      {product.title}
    </Link>
  )
}

function ListSkeleton() {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface" aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="flex items-center gap-3 p-3 md:px-4" aria-hidden="true">
          <div className="skeleton size-12 rounded-lg" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-1/2 rounded" />
            <div className="skeleton h-3 w-20 rounded" />
          </div>
        </li>
      ))}
    </ul>
  )
}
