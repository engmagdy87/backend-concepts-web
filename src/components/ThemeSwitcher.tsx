import { Monitor, Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { setTheme, themeStore, type Theme } from '@/lib/theme'

const options: { value: Theme; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
]

type ThemeSwitcherProps = {
  /** Show the words next to the icons (mobile menu has room; the header doesn't) */
  withLabels?: boolean
}

/** Three buttons: Light / Dark / System. The chosen one is pressed (aria-pressed). */
export function ThemeSwitcher({ withLabels = false }: ThemeSwitcherProps) {
  const current = useSyncExternalStore(themeStore.subscribe, themeStore.get)

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex rounded-xl border border-line bg-page p-1"
    >
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={current === value}
          aria-label={withLabels ? undefined : `${label} theme`}
          title={withLabels ? undefined : `${label} theme`}
          onClick={() => setTheme(value)}
          className={[
            'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium transition-colors',
            current === value ? 'bg-primary text-on-primary' : 'text-muted hover:text-ink',
            withLabels ? 'flex-1 px-3' : '',
          ].join(' ')}
        >
          <Icon className="size-5 shrink-0" aria-hidden="true" />
          {withLabels && label}
        </button>
      ))}
    </div>
  )
}
