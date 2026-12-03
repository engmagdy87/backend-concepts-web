import { Route, Routes } from 'react-router'
import { Layout } from '@/app/Layout'
import { LoginPage } from '@/features/auth/LoginPage'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { SignupPage } from '@/features/auth/SignupPage'
import { CartPage } from '@/features/cart/CartPage'
import { CatalogPage } from '@/features/catalog/CatalogPage'
import { ProductPage } from '@/features/catalog/ProductPage'
import { CheckoutCancelPage } from '@/features/checkout/CheckoutCancelPage'
import { CheckoutSuccessPage } from '@/features/checkout/CheckoutSuccessPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { StyleGuidePage } from '@/pages/StyleGuidePage'

// Every page lives inside <Layout> (header, main, footer). Placeholders are replaced chapter by chapter.
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="products/:id" element={<ProductPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        {/* Stripe returns to these two: the paths must stay exactly so (FRONTEND_URL on the backend) */}
        <Route path="checkout/success" element={<CheckoutSuccessPage />} />
        <Route path="checkout/cancel" element={<CheckoutCancelPage />} />
        {/* Logged-in users only */}
        <Route element={<RequireAuth />}>
          <Route path="cart" element={<CartPage />} />
          <Route path="orders" element={<ComingSoonPage title="My orders" chapter={5} />} />
        </Route>
        {import.meta.env.DEV && <Route path="styleguide" element={<StyleGuidePage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
