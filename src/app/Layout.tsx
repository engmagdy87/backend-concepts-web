import { Outlet } from 'react-router'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Keyboard users can jump past the header straight to the page */}
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-3 font-semibold text-on-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="page-container flex-1 py-8 sm:py-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
