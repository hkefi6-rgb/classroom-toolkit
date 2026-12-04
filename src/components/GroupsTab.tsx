import { useState } from 'react'
import { MAX_GROUPS, MIN_GROUPS, splitIntoGroups } from '../lib/groups'
import type { ClassSlot } from '../types'
import { ShuffleIcon } from './Icons'

interface GroupsTabProps {
  activeClass: ClassSlot
  groupCount: number
  onChangeGroupCount: (count: number) => void
  onOpenClassManager: () => void
}

const GROUP_OPTIONS = Array.from(
  { length: MAX_GROUPS - MIN_GROUPS + 1 },
  (_, idx) => MIN_GROUPS + idx,
)

function formatStudentCount(count: number): string {
  if (count === 1) return 'تلميذ واحد'
  if (count === 2) return 'تلميذان'
  if (count <= 10) return `${count} تلاميذ`
  return `${count} تلميذاً`
}

export function GroupsTab({
  activeClass,
  groupCount,
  onChangeGroupCount,
  onOpenClassManager,
}: GroupsTabProps) {
  const students = activeClass.students

  const [groups, setGroups] = useState<string[][]>(() =>
    splitIntoGroups(students, groupCount),
  )

  const handleReshuffle = () => {
    setGroups((prev) => splitIntoGroups(students, groupCount, Math.random, prev))
  }

  if (students.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center rounded-3xl border border-border-soft bg-surface p-8 text-center shadow-xs">
        <p className="text-xl font-extrabold text-ink">لا يوجد تلاميذ في هذا القسم حالياً</p>
        <p className="mt-2 text-base text-muted">
          أضف أسماء تلاميذ {activeClass.name} لتوزيعهم على مجموعات عمل.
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

  const fewerStudentsThanGroups = students.length < groupCount

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      {/* Controls card */}
      <section className="rounded-3xl border border-border-soft bg-surface p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink sm:text-lg">
            عدد المجموعات ({activeClass.name} · {formatStudentCount(students.length)})
          </h2>
          <button
            type="button"
            onClick={handleReshuffle}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-base font-black text-accent-ink shadow-xs transition-colors hover:bg-accent-hover"
          >
            <ShuffleIcon className="size-5 shrink-0" />
            <span>إعادة التوزيع</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="عدد المجموعات"
          className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7"
        >
          {GROUP_OPTIONS.map((count) => {
            const isSelected = groupCount === count
            return (
              <button
                key={count}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${count} مجموعات`}
                onClick={() => onChangeGroupCount(count)}
                className={`min-h-12 rounded-2xl border-2 px-3 py-2 text-lg font-black transition-colors ${
                  isSelected
                    ? 'border-accent bg-accent text-accent-ink shadow-xs'
                    : 'border-border bg-surface-alt/60 text-ink hover:bg-surface-alt'
                }`}
              >
                {count}
              </button>
            )
          })}
        </div>

        {fewerStudentsThanGroups ? (
          <p className="mt-3 rounded-2xl bg-warm-soft px-4 py-2.5 text-sm font-bold text-warm-ink">
            عدد التلاميذ ({students.length}) أقل من عدد المجموعات المختار ({groupCount})، تم إنشاء{' '}
            {groups.length} مجموعات.
          </p>
        ) : null}
      </section>

      {/* Numbered group cards */}
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          groups.length === 2 || groups.length === 4
            ? ''
            : groups.length >= 7
              ? 'lg:grid-cols-3 xl:grid-cols-4'
              : 'lg:grid-cols-3'
        }`}
      >
        {groups.map((members, index) => (
          <section
            key={`group-${index + 1}`}
            aria-label={`المجموعة ${index + 1}`}
            className="flex flex-col rounded-3xl border border-border-soft bg-surface p-4 shadow-xs sm:p-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border-soft pb-3">
              <h3 className="text-lg font-black text-accent-text sm:text-xl">
                المجموعة {index + 1}
              </h3>
              <span className="rounded-full bg-surface-alt px-3 py-0.5 text-xs font-extrabold text-muted sm:text-sm">
                {formatStudentCount(members.length)}
              </span>
            </div>

            <ol role="list" className="mt-3 flex flex-col gap-2">
              {members.map((student, memberIndex) => (
                <li
                  key={`${index}-${memberIndex}-${student}`}
                  className="flex items-center gap-2.5 rounded-xl bg-canvas px-3 py-2 text-base font-bold text-ink sm:text-lg"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-black text-accent-text"
                  >
                    {memberIndex + 1}
                  </span>
                  <span data-testid="group-member" className="break-words">
                    {student}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
