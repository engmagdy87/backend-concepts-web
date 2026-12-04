import { ArrowRight, Package, ReceiptText, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { formatPrice } from '@/lib/format'
import { useMe } from '@/features/auth/useAuth'
import { useAdminStats } from '@/features/admin/useAdminOrders'
import { useAdminProductCount } from '@/features/admin/useAdminProducts'
import { useAdminUserCount } from '@/features/admin/useAdminUsers'

/** The dashboard's front page: the shop in numbers, each linking to where you act on it */
export function AdminHomePage() {
  const me = useMe()
  const total = useAdminProductCount()
  const published = useAdminProductCount('true')
  const drafts = useAdminProductCount('false')
  const users = useAdminUserCount()
  const customers = useAdminUserCount('customer')
  const admins = useAdminUserCount('admin')
  const stats = useAdminStats()

  return (
    <section className="space-y-6">
      <title>Home · Admin · Nimble</title>
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">Hi, {me?.firstName ?? 'there'}</h1>
        <p className="text-muted">Here's the shop at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={<Package className="size-5" aria-hidden="true" />}
          label="Products"
          value={total.data}
          failed={total.isError}
          details={[
            { label: 'published', value: published.data, to: '/admin/products?status=published' },
            { label: 'drafts', value: drafts.data, to: '/admin/products?status=draft' },
          ]}
          link={{ to: '/admin/products', label: 'Manage products' }}
        />
        <StatCard
          icon={<Users className="size-5" aria-hidden="true" />}
          label="Users"
          value={users.data}
          failed={users.isError}
          details={[
            { label: 'customers', value: customers.data, to: '/admin/users?role=customer' },
            {
              label: admins.data === 1 ? 'admin' : 'admins',
              value: admins.data,
              to: '/admin/users?role=admin',
            },
          ]}
          link={{ to: '/admin/users', label: 'Manage users' }}
        />
        <StatCard
          icon={<ReceiptText className="size-5" aria-hidden="true" />}
          label="Sales"
          value={stats.data && formatPrice(stats.data.revenue)}
          failed={stats.isError}
          details={[
            { label: 'orders', value: stats.data?.orders, to: '/admin/orders' },
            { label: 'paid', value: stats.data?.paidOrders, to: '/admin/orders?status=paid' },
            {
              label: 'not paid',
              value: stats.data && stats.data.orders - stats.data.paidOrders,
              to: '/admin/orders?status=pending',
            },
          ]}
          link={{ to: '/admin/orders', label: 'View orders' }}
        />
      </div>
    </section>
  )
}

type StatCardProps = {
  icon: ReactNode
  label: string
  /** A count, or text such as a price */
  value: number | string | undefined
  failed: boolean
  details: { label: string; value: number | undefined; to?: string }[]
  link?: { to: string; label: string }
}

function StatCard({ icon, label, value, failed, details, link }: StatCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
      <h2 className="flex items-center gap-2 font-semibold text-muted">
        <span className="text-accent">{icon}</span>
        {label}
      </h2>
      {failed ? (
        <p className="text-danger">Couldn't load this number.</p>
      ) : value === undefined ? (
        <div className="skeleton h-10 w-20 rounded" aria-label="Loading" />
      ) : (
        <p className="text-4xl font-bold text-primary tabular-nums">{value}</p>
      )}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-muted">
        {details.map((detail) => (
          <li key={detail.label}>
            {detail.to ? (
              <Link
                to={detail.to}
                className="underline-offset-4 hover:text-primary hover:underline"
              >
                <span className="font-semibold text-ink tabular-nums">{detail.value ?? '–'}</span>{' '}
                {detail.label}
              </Link>
            ) : (
              <>
                <span className="font-semibold text-ink tabular-nums">{detail.value ?? '–'}</span>{' '}
                {detail.label}
              </>
            )}
          </li>
        ))}
      </ul>
      {link && (
        <Link
          to={link.to}
          className="mt-auto inline-flex min-h-11 items-center gap-1 self-start font-semibold text-primary underline-offset-4 hover:underline"
        >
          {link.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </article>
  )
}
