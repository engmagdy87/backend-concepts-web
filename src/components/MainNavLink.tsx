import { Link, NavLink, useLocation } from 'react-router'
import { navLinkClass, type mainLinks } from '@/components/nav'

type MainNavLinkProps = {
  link: (typeof mainLinks)[number]
  onClick?: () => void
}

/**
 * A main link that is also highlighted and announced as the current page on its sub-pages,
 * e.g. Shop on /products/7. NavLink only knows its own path (and drops aria-current when it
 * thinks it isn't active), so on a sub-page we render a plain Link marked by hand.
 */
export function MainNavLink({ link, onClick }: MainNavLinkProps) {
  const { pathname } = useLocation()
  const onSubPage = link.alsoActiveOn.some((prefix) => pathname.startsWith(prefix))

  if (onSubPage) {
    return (
      <Link
        to={link.to}
        onClick={onClick}
        aria-current="page"
        className={navLinkClass({ isActive: true })}
      >
        {link.label}
      </Link>
    )
  }

  return (
    <NavLink to={link.to} end={link.end} onClick={onClick} className={navLinkClass}>
      {link.label}
    </NavLink>
  )
}
