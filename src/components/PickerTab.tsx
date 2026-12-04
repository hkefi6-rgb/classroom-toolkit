import { useEffect, useId, useRef, useState } from 'react'
import { buildShuffleSequence, getEligibleIndices, pickRandomIndex } from '../lib/picker'
import type { ClassSlot } from '../types'
import { ResetIcon, ShuffleIcon, SparklesIcon } from './Icons'

interface PickerTabProps {
  activeClass: ClassSlot
  noRepeat: boolean
  pickedIndices: number[]
  onToggleNoRepeat: (nextValue: boolean) => void
  onRecordPickedIndex: (index: number) => void
  onResetPicked: () => void
  onOpenClassManager: () => void
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function PickerTab({
  activeClass,
  noRepeat,
  pickedIndices,
  onToggleNoRepeat,
  onRecordPickedIndex,
  onResetPicked,
  onOpenClassManager,
}: PickerTabProps) {
  const [displayIndex, setDisplayIndex] = useState<number | null>(null)
  const [isShuffling, setIsShuffling] = useState(false)
  const [hasSettled, setHasSettled] = useState(false)

  const timeoutsRef = useRef<number[]>([])
  const switchId = useId()

  const clearShuffleTimers = () => {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id)
    }
    timeoutsRef.current = []
  }

  useEffect(() => clearShuffleTimers, [])

  const students = activeClass.students
  const eligibleIndices = getEligibleIndices(students.length, pickedIndices, noRepeat)
  const allPicked = noRepeat && students.length > 0 && eligibleIndices.length === 0

  const handlePick = () => {
    if (isShuffling || students.length === 0 || eligibleIndices.length === 0) {
      return
    }

    const finalIndex = pickRandomIndex(eligibleIndices)
    if (finalIndex === null) {
      return
    }

    if (prefersReducedMotion() || students.length === 1) {
      setDisplayIndex(finalIndex)
      setHasSettled(true)
      onRecordPickedIndex(finalIndex)
      return
    }

    clearShuffleTimers()
    setIsShuffling(true)
    setHasSettled(false)

    const sequence = buildShuffleSequence(students.length, finalIndex, 8)
    const stepDelays = [50, 65, 80, 100, 125, 160, 200, 240]
    let elapsed = 0

    sequence.forEach((studentIdx, step) => {
      elapsed += stepDelays[step] ?? 180
      const isLast = step === sequence.length - 1
      const timerId = window.setTimeout(() => {
        setDisplayIndex(studentIdx)
        if (isLast) {
          setIsShuffling(false)
          setHasSettled(true)
          onRecordPickedIndex(finalIndex)
        }
      }, elapsed)
      timeoutsRef.current.push(timerId)
    })
  }

  const handleReset = () => {
    clearShuffleTimers()
    setIsShuffling(false)
    setHasSettled(false)
    setDisplayIndex(null)
    onResetPicked()
  }

  const selectedName =
    displayIndex !== null && displayIndex >= 0 && displayIndex < students.length
      ? students[displayIndex]
      : null

  const pickedNames = pickedIndices
    .filter((idx) => idx >= 0 && idx < students.length)
    .map((idx) => ({ idx, name: students[idx] }))

  if (students.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center rounded-3xl border border-border-soft bg-surface p-8 text-center shadow-xs">
        <p className="text-xl font-extrabold text-ink">لا يوجد تلاميذ في هذا القسم حالياً</p>
        <p className="mt-2 text-base text-muted">
          أضف أسماء تلاميذ {activeClass.name} للبدء باستخدام القرعة العشوائية.
        </p>
        <button
          type="button"
          onClick={onOpenClassManager}
          className="mt-6 min-h-14 rounded-2xl bg-accent px-6 py-3 text-lg font-black text-accent-ink shadow-xs transition-colors hover:bg-accent-hover"
        >
          إضافة تلاميذ القسم
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      {/* Status header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-soft bg-surface px-4 py-3 shadow-xs">
        <span className="text-base font-extrabold text-ink">{activeClass.name}</span>
        <span className="rounded-full bg-accent-soft px-3.5 py-1 text-sm font-extrabold text-accent-text">
          {noRepeat
            ? `المتبقي: ${eligibleIndices.length} من ${students.length}`
            : `عدد التلاميذ: ${students.length}`}
        </span>
      </div>

      {/* Projector-grade reveal card */}
      <section className="flex min-h-60 flex-col items-center justify-center rounded-3xl border-2 border-border-soft bg-surface px-5 py-8 text-center shadow-xs sm:min-h-72 sm:px-8">
        {selectedName ? (
          <div className="flex flex-col items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-extrabold ${
                isShuffling ? 'bg-warm-soft text-warm-ink' : 'bg-accent-soft text-accent-text'
              }`}
            >
              <SparklesIcon className="size-4 shrink-0" />
              <span>{isShuffling ? 'جاري الاختيار...' : 'التلميذ المختار'}</span>
            </span>
            <p
              data-testid="picker-result"
              className={`picker-student-name font-black text-ink ${
                isShuffling ? 'picker-shuffling' : hasSettled ? 'picker-settled' : ''
              }`}
            >
              {selectedName}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <p data-testid="picker-result" className="text-xl font-bold text-muted sm:text-2xl">
              اضغط على الزر لاختيار تلميذ
            </p>
          </div>
        )}

        {allPicked && !isShuffling ? (
          <p className="mt-4 rounded-2xl bg-warm-soft px-4 py-2 text-sm font-extrabold text-warm-ink sm:text-base">
            تم اختيار جميع التلاميذ! اضغط على إعادة ضبط القرعة للبدء من جديد.
          </p>
        ) : null}

        <div role="status" aria-live="polite" className="visually-hidden">
          {!isShuffling && selectedName ? `التلميذ المختار هو ${selectedName}` : ''}
        </div>
      </section>

      {/* Primary actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={isShuffling || allPicked}
          onClick={handlePick}
          className="inline-flex min-h-14 flex-1 items-center justify-center gap-2.5 rounded-2xl bg-accent px-6 py-3.5 text-xl font-black text-accent-ink shadow-xs transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShuffleIcon className="size-6 shrink-0" />
          <span>{isShuffling ? 'جاري السحب...' : 'اختر تلميذاً'}</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-border bg-surface px-5 py-3 text-base font-extrabold text-ink transition-colors hover:bg-surface-alt"
        >
          <ResetIcon className="size-5 shrink-0" />
          <span>إعادة ضبط القرعة</span>
        </button>
      </div>

      {/* No-repeat native HTML switch */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-soft bg-surface px-4 py-3.5 shadow-xs">
        <label htmlFor={switchId} className="cursor-pointer text-base font-bold text-ink sm:text-lg">
          عدم تكرار التلميذ المختار
        </label>
        <input
          id={switchId}
          type="checkbox"
          checked={noRepeat}
          onChange={(e) => onToggleNoRepeat(e.target.checked)}
          {...({ switch: '' } as Record<string, unknown>)}
        />
      </div>

      {/* Already picked chips when no-repeat is enabled */}
      {noRepeat && pickedNames.length > 0 ? (
        <section aria-label="التلاميذ الذين تم اختيارهم" className="rounded-2xl border border-border-soft bg-surface p-4 shadow-xs">
          <h2 className="text-sm font-extrabold text-muted">
            تم اختيارهم ({pickedNames.length})
          </h2>
          <ul role="list" className="mt-2.5 flex flex-wrap gap-2">
            {pickedNames.map(({ idx, name }) => (
              <li
                key={`${idx}-${name}`}
                className="rounded-xl border border-border-soft bg-surface-alt px-3 py-1 text-sm font-bold text-ink"
              >
                {name}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
