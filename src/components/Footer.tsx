export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="page-container flex flex-col gap-2 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>Nimble · a learning project</p>
        <p>
          Built on the{' '}
          <a
            href="https://backend-concepts-production.up.railway.app/docs"
            className="font-medium text-primary underline underline-offset-2 hover:no-underline"
          >
            backend-concepts API
          </a>
        </p>
      </div>
    </footer>
  )
}
