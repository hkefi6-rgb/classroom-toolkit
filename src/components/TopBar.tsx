import type { ClassSlot, ResolvedColorScheme } from '../types'
import { ClassListIcon, MoonIcon, SunIcon } from './Icons'

interface TopBarProps {
  activeClass: ClassSlot
  renderedScheme: ResolvedColorScheme
  onOpenClassManager: () => void
  onToggleTheme: () => void
}

export function TopBar({
  activeClass,
  renderedScheme,
  onOpenClassManager,
  onToggleTheme,
}: TopBarProps) {
  const themeActionLabel =
    renderedScheme === 'dark' ? 'تبديل المظهر إلى الوضع النهاري' : 'تبديل المظهر إلى الوضع الليلي'

  return (
    <header className="sticky top-0 z-20 border-b border-border-soft bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/favicon.svg"
            alt=""
            className="size-9 shrink-0 rounded-xl border border-border-soft sm:size-10"
          />
          <h1 className="truncate text-lg font-black tracking-tight text-ink sm:text-2xl">
            أدوات القسم
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenClassManager}
            aria-label={`إدارة الأقسام: ${activeClass.name} (${activeClass.students.length} تلاميذ)`}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-border bg-surface px-3 py-2 text-sm font-bold text-ink shadow-xs transition-colors hover:bg-surface-alt sm:px-4 sm:text-base"
          >
            <ClassListIcon className="size-5 shrink-0 text-accent-text" />
            <span className="truncate max-w-28 sm:max-w-none">{activeClass.name}</span>
            <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-accent-soft px-2 py-0.5 text-xs font-extrabold text-accent-text sm:text-sm">
              {activeClass.students.length}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeActionLabel}
            className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-2xl border-2 border-border bg-surface p-2.5 text-ink shadow-xs transition-colors hover:bg-surface-alt"
          >
            <span className="theme-show-when-dark items-center justify-center">
              <SunIcon className="size-6 text-warm" />
            </span>
            <span className="theme-show-when-light items-center justify-center">
              <MoonIcon className="size-6 text-accent-text" />
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
