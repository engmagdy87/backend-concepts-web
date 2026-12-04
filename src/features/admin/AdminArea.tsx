import { Navigate, Route, Routes } from 'react-router'
import { AdminLayout } from '@/features/admin/AdminLayout'
import { AdminProductsPage } from '@/features/admin/AdminProductsPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

/**
 * Everything under /admin. App.tsx loads this file with React.lazy, so it becomes its own
 * JavaScript file that only admins download (a customer stops at RequireAdmin first).
 */
export default function AdminArea() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="products" replace />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
