import { useRef, type KeyboardEvent } from 'react'
import type { TabId } from '../types'
import { GroupsIcon, ShuffleIcon, TimerIcon } from './Icons'

interface BottomTabsProps {
  activeTab: TabId
  onSelectTab: (tab: TabId) => void
  runningTimerBadge: string | null
}

const TABS: readonly { id: TabId; label: string }[] = [
  { id: 'timer', label: 'المؤقت' },
  { id: 'picker', label: 'القرعة' },
  { id: 'groups', label: 'المجموعات' },
]

export function BottomTabs({ activeTab, onSelectTab, runningTimerBadge }: BottomTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = TABS.findIndex((t) => t.id === activeTab)
    if (currentIndex === -1) {
      return
    }

    let nextIndex: number | null = null
    // RTL: ArrowLeft advances forward (visually left); ArrowRight moves backward (visually right)
    if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex + 1) % TABS.length
    } else if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex - 1 + TABS.length) % TABS.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = TABS.length - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      const nextTab = TABS[nextIndex]
      onSelectTab(nextTab.id)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border-soft bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div
        role="tablist"
        aria-label="الأدوات الرئيسية"
        onKeyDown={handleKeyDown}
        {...({ focusgroup: 'tablist nomemory' } as Record<string, unknown>)}
        className="mx-auto grid max-w-4xl grid-cols-3"
      >
        {TABS.map((tab, index) => {
          const isSelected = activeTab === tab.id
          const Icon =
            tab.id === 'timer' ? TimerIcon : tab.id === 'picker' ? ShuffleIcon : GroupsIcon

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el
              }}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectTab(tab.id)}
              {...(isSelected ? ({ focusgroupstart: '' } as Record<string, unknown>) : {})}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-2 text-sm font-bold transition-colors sm:min-h-18 sm:flex-row sm:gap-2.5 sm:text-base ${
                isSelected
                  ? 'bg-accent-soft/65 text-accent-text'
                  : 'text-muted hover:bg-surface-alt/70 hover:text-ink'
              }`}
            >
              <Icon className="size-6 shrink-0" />
              <span>{tab.label}</span>
              {tab.id === 'timer' && runningTimerBadge ? (
                <span
                  dir="ltr"
                  className="rounded-full bg-accent px-2 py-0.5 text-xs font-extrabold tabular-nums text-accent-ink"
                >
                  {runningTimerBadge}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
