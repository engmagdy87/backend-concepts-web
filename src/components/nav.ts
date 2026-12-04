// Links shared by the desktop header and the mobile menu.
export const mainLinks = [
  // Shop is also "current" on product pages (/products/7), which belong to the shop
  { to: '/', label: 'Shop', end: true, alsoActiveOn: ['/products/'] },
  { to: '/orders', label: 'My orders', end: false, alsoActiveOn: [] },
]

/** Added after the main links, only for admins (see useIsAdmin) */
export const adminLink = { to: '/admin', label: 'Admin', end: false, alsoActiveOn: [] }

/**
 * NavLink classes. The current page (aria-current="page") is plum, semibold and underlined
 * in tangerine: a cream background alone is invisible on the white header.
 */
export const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'inline-flex min-h-11 items-center rounded-lg px-3 transition-colors hover:bg-page',
    isActive
      ? 'font-semibold text-primary underline decoration-accent decoration-2 underline-offset-8'
      : 'font-medium text-ink',
  ].join(' ')
