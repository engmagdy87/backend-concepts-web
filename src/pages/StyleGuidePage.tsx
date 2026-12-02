// Style guide: every color pair, button and badge in one place (dev only: /styleguide).
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { unwrap } from '@/api/errors'
import { queryKeys } from '@/api/queryKeys'
import { Logo } from '@/components/Logo'
import { API_URL } from '@/lib/config'

export function StyleGuidePage() {
  // A first real query: is the API up? (GET /health through the typed client + cache)
  const health = useQuery({
    queryKey: queryKeys.health,
    queryFn: () => unwrap(api.GET('/health')),
  })

  return (
    <div className="space-y-8">
      <title>Style guide · Nimble</title>
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-6">
          <Logo />
          <Logo withName={false} />
          <span className="rounded-lg bg-primary px-3 py-2">
            <Logo tone="dark" />
          </span>
        </div>
        <h1 className="text-3xl font-bold">Style guide</h1>
        <p className="text-muted">
          Citrus Atelier palette check: every pair here passes WCAG AA, in light and dark (switch in
          the header).
        </p>
        <p className="text-sm text-muted">
          API: <code>{API_URL}</code> · {health.isPending && 'checking…'}
          {health.isSuccess && <span className="text-success">online</span>}
          {health.isError && <span className="text-danger">{health.error.message}</span>}
        </p>
      </header>

      <section className="flex flex-wrap items-center gap-3">
        <button className="min-h-11 rounded-lg bg-primary px-5 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent">
          Primary button
        </button>
        <button className="min-h-11 rounded-lg bg-accent px-5 font-semibold text-on-accent transition-colors hover:bg-primary hover:text-on-primary">
          Call to action
        </button>
        <button className="min-h-11 rounded-lg border border-muted bg-surface px-5 font-semibold text-primary hover:bg-page">
          Secondary
        </button>
      </section>

      <section className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="space-y-3 rounded-xl border border-line bg-surface p-4">
          <div className="flex gap-2">
            <span className="rounded-full bg-highlight px-2 py-0.5 text-xs font-semibold text-on-accent">
              New
            </span>
            <span className="rounded-full bg-danger px-2 py-0.5 text-xs font-semibold text-on-danger">
              Sale
            </span>
          </div>
          <div className="aspect-square rounded-lg bg-page" />
          <h2 className="font-semibold">Product card</h2>
          <p className="text-sm text-muted">Secondary text in muted mauve.</p>
          <p className="text-lg font-bold text-ink">$19.99</p>
        </article>

        <article className="space-y-3 rounded-xl border border-line bg-surface p-4">
          <h2 className="font-semibold">Messages</h2>
          <p className="text-success">Payment received.</p>
          <p className="text-danger">Invalid email or password.</p>
        </article>

        <form className="space-y-2 rounded-xl border border-line bg-surface p-4">
          <label htmlFor="email" className="block font-semibold">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            className="min-h-11 w-full rounded-lg border border-muted bg-surface px-3 placeholder:text-muted"
          />
        </form>
      </section>
    </div>
  )
}
