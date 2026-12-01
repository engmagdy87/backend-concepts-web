type LogoProps = {
  /** Show the "Nimble" name next to the symbol */
  withName?: boolean
  /** `light` = plum, for light backgrounds; `dark` = cream, for plum or dark backgrounds */
  tone?: 'light' | 'dark'
  className?: string
}

/**
 * Nimble logo: the bag symbol (inline SVG, sharp at any size) + the name as real text.
 * The bag uses `currentColor` (set by `tone`); the bolt is always tangerine.
 */
export function Logo({ withName = true, tone = 'light', className = '' }: LogoProps) {
  const color = tone === 'light' ? 'text-primary' : 'text-page'
  return (
    // Sizes are in em, so the symbol always matches the name's font size.
    <span
      className={`inline-flex items-center gap-[0.35em] text-2xl font-semibold tracking-tight ${color} ${className}`}
    >
      {/* viewBox cropped to the bag itself (x 20–108, y 12–123), so there's no empty side space; -top nudges it onto the middle of the letters (optical centering) */}
      <svg
        viewBox="20 12 88 111"
        className="relative -top-[0.04em] h-[1.1em] w-auto shrink-0"
        aria-hidden="true"
      >
        <path d="M27 46h74l7 68a8 8 0 0 1-8 9H28a8 8 0 0 1-8-9l7-68Z" fill="currentColor" />
        <path
          d="M43 48V39a21 21 0 0 1 42 0v9"
          fill="none"
          stroke="currentColor"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path d="m70 58-20 31h16l-7 25 26-36H68l10-20Z" fill="#f26a3d" />
      </svg>
      {withName ? <span>Nimble</span> : <span className="sr-only">Nimble</span>}
    </span>
  )
}
