// Links shared by the desktop header and the mobile menu.
export const mainLinks = [
  { to: '/', label: 'Shop', end: true },
  { to: '/orders', label: 'My orders', end: false },
]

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
