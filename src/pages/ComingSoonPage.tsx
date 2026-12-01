type ComingSoonPageProps = {
  title: string
  chapter: number
}

/** Placeholder for pages that later chapters build. */
export function ComingSoonPage({ title, chapter }: ComingSoonPageProps) {
  return (
    <section className="space-y-2">
      <title>{`${title} · Nimble`}</title>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-muted">Coming in chapter {chapter}.</p>
    </section>
  )
}
