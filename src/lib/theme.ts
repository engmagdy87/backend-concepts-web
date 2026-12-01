// Color theme: 'light', 'dark', or 'system' (follow the device setting). One small store, so
// every ThemeSwitcher (header + mobile menu) shows the same choice.
// index.html runs the same logic before the page draws, so there's no flash of the wrong theme.
// Loaded through ThemeSwitcher (always in the header), not main.tsx: a module imported only by
// components can be hot-updated; one imported by main.tsx forces a full page reload in dev.

export type Theme = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'nimble-theme'
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')
// Browser bar color (Android Chrome, Safari): the page color of each theme
const BAR_COLOR = { light: '#45233f', dark: '#1c1720' }

function readStored(): Theme {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    return 'system' // storage blocked (private mode, settings): just follow the device
  }
}

let theme: Theme = readStored()
const listeners = new Set<() => void>()

/** Put the right class on <html> and the right bar color. */
function apply() {
  const dark = theme === 'dark' || (theme === 'system' && systemDark.matches)
  document.documentElement.classList.toggle('dark', dark)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? BAR_COLOR.dark : BAR_COLOR.light)
}

// When the device switches light/dark (e.g. at sunset), follow it if the choice is 'system'
systemDark.addEventListener('change', () => {
  if (theme === 'system') apply()
})

export function setTheme(next: Theme) {
  theme = next
  try {
    if (next === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Can't remember it on this device; the choice still works until the page reloads
  }
  apply()
  listeners.forEach((notify) => notify())
}

// For React's useSyncExternalStore
export const themeStore = {
  subscribe(notify: () => void) {
    listeners.add(notify)
    return () => listeners.delete(notify)
  },
  get: () => theme,
}

apply()
