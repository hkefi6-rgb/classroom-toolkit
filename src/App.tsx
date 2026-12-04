import { useCallback, useEffect, useState } from 'react'
import { BottomTabs } from './components/BottomTabs'
import { ClassManagerDialog } from './components/ClassManagerDialog'
import { GroupsTab } from './components/GroupsTab'
import { PickerTab } from './components/PickerTab'
import { TimerTab } from './components/TimerTab'
import { TopBar } from './components/TopBar'
import {
  loadClassStore,
  loadGroupCount,
  loadPickerStore,
  saveClassStore,
  saveGroupCount,
  savePickerStore,
} from './lib/classes'
import {
  applyColorSchemeMeta,
  computeNextSchemeStorage,
  getRenderedScheme,
  getStoredScheme,
  getSystemPrefersDark,
} from './lib/theme'
import type { ColorSchemePreference, TabId } from './types'

const TAB_TITLES: Record<TabId, string> = {
  timer: 'المؤقت',
  picker: 'القرعة',
  groups: 'المجموعات',
}

function listsMatch(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('timer')
  const [classStore, setClassStore] = useState(() => loadClassStore())
  const [pickerStore, setPickerStore] = useState(() => loadPickerStore())
  const [groupCount, setGroupCount] = useState(() => loadGroupCount())
  const [isClassManagerOpen, setIsClassManagerOpen] = useState(false)
  const [runningTimerBadge, setRunningTimerBadge] = useState<string | null>(null)

  const [storedScheme, setStoredScheme] = useState<ColorSchemePreference>(() => getStoredScheme())
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => getSystemPrefersDark())

  const renderedScheme = getRenderedScheme(storedScheme, systemPrefersDark)

  // Keep <meta name="color-scheme"> synced and listen for OS/other-tab theme updates
  useEffect(() => {
    applyColorSchemeMeta(storedScheme)
  }, [storedScheme])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches)
    }
    mq.addEventListener('change', handleChange)
    return () => mq.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'classroom-toolkit:color-scheme') {
        setStoredScheme(getStoredScheme())
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Update SPA document title cleanly per active view
  useEffect(() => {
    const tabTitle = TAB_TITLES[activeTab]
    document.title = runningTimerBadge
      ? `${runningTimerBadge} | ${tabTitle} — أدوات القسم`
      : `${tabTitle} — أدوات القسم`
  }, [activeTab, runningTimerBadge])

  const activeClass =
    classStore.classes.find((slot) => slot.id === classStore.activeClassId) ??
    classStore.classes[0]

  const pickedIndices = pickerStore.pickedByClass[activeClass.id] ?? []

  const handleToggleTheme = () => {
    setStoredScheme((prev) => computeNextSchemeStorage(prev, systemPrefersDark))
  }

  const handleToggleNoRepeat = (nextValue: boolean) => {
    setPickerStore((prev) => {
      const updated = { ...prev, noRepeat: nextValue }
      savePickerStore(updated)
      return updated
    })
  }

  const handleRecordPickedIndex = useCallback(
    (index: number) => {
      setPickerStore((prev) => {
        if (!prev.noRepeat) {
          return prev
        }
        const current = prev.pickedByClass[activeClass.id] ?? []
        if (current.includes(index)) {
          return prev
        }
        const updated = {
          ...prev,
          pickedByClass: {
            ...prev.pickedByClass,
            [activeClass.id]: [...current, index],
          },
        }
        savePickerStore(updated)
        return updated
      })
    },
    [activeClass.id],
  )

  const handleResetPicked = useCallback(() => {
    setPickerStore((prev) => {
      const updated = {
        ...prev,
        pickedByClass: {
          ...prev.pickedByClass,
          [activeClass.id]: [],
        },
      }
      savePickerStore(updated)
      return updated
    })
  }, [activeClass.id])

  const handleChangeGroupCount = (count: number) => {
    setGroupCount(count)
    saveGroupCount(count)
  }

  const handleSaveClasses = (
    updatedById: Record<string, string[]>,
    nextActiveClassId: string,
  ) => {
    const changedClassIds: string[] = []
    const nextClasses = classStore.classes.map((slot) => {
      const nextStudents = updatedById[slot.id] ?? slot.students
      if (!listsMatch(slot.students, nextStudents)) {
        changedClassIds.push(slot.id)
      }
      return { ...slot, students: nextStudents }
    })

    const nextClassStore = {
      activeClassId: nextActiveClassId,
      classes: nextClasses,
    }
    setClassStore(nextClassStore)
    saveClassStore(nextClassStore)

    if (changedClassIds.length > 0) {
      setPickerStore((prev) => {
        const nextPickedByClass = { ...prev.pickedByClass }
        for (const id of changedClassIds) {
          nextPickedByClass[id] = []
        }
        const nextPicker = { ...prev, pickedByClass: nextPickedByClass }
        savePickerStore(nextPicker)
        return nextPicker
      })
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <TopBar
        activeClass={activeClass}
        renderedScheme={renderedScheme}
        onOpenClassManager={() => setIsClassManagerOpen(true)}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-3 pt-4 pb-28 sm:px-6 sm:pt-6 sm:pb-32">
        <div
          role="tabpanel"
          aria-labelledby="tab-timer"
          hidden={activeTab !== 'timer'}
          tabIndex={activeTab === 'timer' ? 0 : undefined}
        >
          <TimerTab onRunningBadgeChange={setRunningTimerBadge} />
        </div>

        <div
          role="tabpanel"
          aria-labelledby="tab-picker"
          hidden={activeTab !== 'picker'}
          tabIndex={activeTab === 'picker' ? 0 : undefined}
        >
          <PickerTab
            key={`${activeClass.id}::${activeClass.students.join('\n')}`}
            activeClass={activeClass}
            noRepeat={pickerStore.noRepeat}
            pickedIndices={pickedIndices}
            onToggleNoRepeat={handleToggleNoRepeat}
            onRecordPickedIndex={handleRecordPickedIndex}
            onResetPicked={handleResetPicked}
            onOpenClassManager={() => setIsClassManagerOpen(true)}
          />
        </div>

        <div
          role="tabpanel"
          aria-labelledby="tab-groups"
          hidden={activeTab !== 'groups'}
          tabIndex={activeTab === 'groups' ? 0 : undefined}
        >
          <GroupsTab
            key={`${activeClass.id}::${activeClass.students.join('\n')}::${groupCount}`}
            activeClass={activeClass}
            groupCount={groupCount}
            onChangeGroupCount={handleChangeGroupCount}
            onOpenClassManager={() => setIsClassManagerOpen(true)}
          />
        </div>
      </main>

      <BottomTabs
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        runningTimerBadge={activeTab !== 'timer' ? runningTimerBadge : null}
      />

      <ClassManagerDialog
        isOpen={isClassManagerOpen}
        classes={classStore.classes}
        activeClassId={classStore.activeClassId}
        onClose={() => setIsClassManagerOpen(false)}
        onSaveClasses={handleSaveClasses}
      />
    </div>
  )
}
