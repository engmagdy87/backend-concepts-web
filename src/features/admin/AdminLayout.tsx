import { ShieldCheck } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { navLinkClass } from '@/components/nav'

const sections = [{ to: '/admin/products', label: 'Products' }]

/** The admin frame: a label that says where you are, and the admin sections as tabs */
export function AdminLayout() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-2">
        <p className="inline-flex items-center gap-2 font-semibold text-primary">
          <ShieldCheck className="size-5 text-accent" aria-hidden="true" />
          Admin
        </p>
        <nav aria-label="Admin" className="flex gap-1">
          {sections.map((section) => (
            <NavLink key={section.to} to={section.to} className={navLinkClass}>
              {section.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <Outlet />
    </div>
  )
}
