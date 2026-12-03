import type { ReactNode } from 'react'
import { Link } from 'react-router'

// The centered card used by the checkout return pages (success, cancel)

export const primaryLinkClass =
  'inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-semibold text-on-primary transition-colors hover:bg-accent hover:text-on-accent'
export const secondaryLinkClass =
  'inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-5 font-semibold text-ink hover:bg-page'

/** The centered card every state uses; role="status" so screen readers hear each change */
export function Panel({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
}) {
  return (
    <section
      role="status"
      className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-xl border border-line bg-surface p-8 text-center"
    >
      <title>{`${title} · Nimble`}</title>
      {icon}
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </section>
  )
}

type LinkSpec = { to: string; label: string }

export function Actions({ primary, secondary }: { primary?: LinkSpec; secondary: LinkSpec }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {primary && (
        <Link to={primary.to} className={primaryLinkClass}>
          {primary.label}
        </Link>
      )}
      <Link to={secondary.to} className={secondaryLinkClass}>
        {secondary.label}
      </Link>
    </div>
  )
}
