import { ShieldX } from 'lucide-react'
import { Link } from 'react-router'

/**
 * A logged-in customer opened an admin page, or the server answered 403 (e.g. the role was
 * taken away during this visit). Same shape as the 404 page, with the reason spelled out.
 */
export function AdminOnlyPage() {
  return (
    <section className="mx-auto max-w-md space-y-4 py-12 text-center">
      <title>Admins only · Nimble</title>
      <ShieldX className="mx-auto size-14 text-accent" aria-hidden="true" />
      <h1 className="text-3xl font-bold">Admins only</h1>
      <p className="text-muted">
        This part of Nimble is for the people who run the shop. Your account can shop and see its
        orders, but not change products.
      </p>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent"
      >
        Back to the shop
      </Link>
    </section>
  )
}
