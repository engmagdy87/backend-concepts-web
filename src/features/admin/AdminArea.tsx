import { Route, Routes } from 'react-router'
import { AdminHomePage } from '@/features/admin/AdminHomePage'
import { AdminOrdersPage } from '@/features/admin/AdminOrdersPage'
import { AdminProductFormPage } from '@/features/admin/AdminProductFormPage'
import { AdminProductsPage } from '@/features/admin/AdminProductsPage'
import { AdminUserFormPage } from '@/features/admin/AdminUserFormPage'
import { AdminUsersPage } from '@/features/admin/AdminUsersPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

/**
 * Everything under /admin. App.tsx loads this file with React.lazy, so it becomes its own
 * JavaScript file that only admins download (a customer stops at RequireAdmin first).
 * The dashboard header (Home / Products / Orders) comes from Layout, which knows we're in /admin.
 */
export default function AdminArea() {
  return (
    <Routes>
      <Route index element={<AdminHomePage />} />
      <Route path="products" element={<AdminProductsPage />} />
      <Route path="products/new" element={<AdminProductFormPage />} />
      <Route path="products/:id" element={<AdminProductFormPage />} />
      <Route path="orders" element={<AdminOrdersPage />} />
      <Route path="users" element={<AdminUsersPage />} />
      <Route path="users/new" element={<AdminUserFormPage />} />
      <Route path="users/:id" element={<AdminUserFormPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
