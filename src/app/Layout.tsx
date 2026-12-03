import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Toaster } from '@/components/Toaster'
import { useLiveUpdates } from '@/realtime/useLiveUpdates'

export function Layout() {
  useLiveUpdates()

  // A new page starts at the top (the simple router mode doesn't do this by itself).
  // Only the path counts: list options (?page, ?sort…) are handled by the shop page.
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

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
      <Toaster />
    </div>
  )
}
