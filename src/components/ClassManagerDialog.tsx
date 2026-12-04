import { useEffect, useId, useRef, useState } from 'react'
import { DEFAULT_CLASSES } from '../data/defaultClasses'
import { parseStudentLines } from '../lib/classes'
import type { ClassSlot } from '../types'
import { CloseIcon } from './Icons'

interface ClassManagerDialogProps {
  isOpen: boolean
  classes: ClassSlot[]
  activeClassId: string
  onClose: () => void
  onSaveClasses: (updatedDrafts: Record<string, string[]>, nextActiveClassId: string) => void
}

function buildInitialDrafts(classes: ClassSlot[]): Record<string, string> {
  const drafts: Record<string, string> = {}
  for (const slot of classes) {
    drafts[slot.id] = slot.students.join('\n')
  }
  return drafts
}

function ClassManagerForm({
  classes,
  activeClassId,
  titleId,
  onClose,
  onSaveClasses,
}: {
  classes: ClassSlot[]
  activeClassId: string
  titleId: string
  onClose: () => void
  onSaveClasses: (updatedDrafts: Record<string, string[]>, nextActiveClassId: string) => void
}) {
  const [editingClassId, setEditingClassId] = useState(activeClassId)
  const [draftTextById, setDraftTextById] = useState<Record<string, string>>(() =>
    buildInitialDrafts(classes),
  )

  const textareaId = useId()
  const hintId = useId()

  const currentDraftText = draftTextById[editingClassId] ?? ''
  const parsedCurrent = parseStudentLines(currentDraftText)

  const handleSave = () => {
    const updatedById: Record<string, string[]> = {}
    for (const slot of classes) {
      const text = draftTextById[slot.id] ?? slot.students.join('\n')
      updatedById[slot.id] = parseStudentLines(text)
    }
    onSaveClasses(updatedById, editingClassId)
    onClose()
  }

  const handleRestoreDefaults = () => {
    const def = DEFAULT_CLASSES.find((item) => item.id === editingClassId)
    if (!def) {
      return
    }
    setDraftTextById((prev) => ({
      ...prev,
      [editingClassId]: def.students.join('\n'),
    }))
  }

  return (
    <div className="flex max-h-[88dvh] flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-border-soft px-5 py-4">
        <h1 id={titleId} className="text-xl font-black text-ink">
          إدارة قوائم الأقسام
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة إدارة الأقسام"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border-soft bg-surface-alt text-ink transition-colors hover:bg-border-soft/40"
        >
          <CloseIcon className="size-5" />
        </button>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto px-5 py-4">
        <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="اختيار القسم">
          {classes.map((slot) => {
            const isSelected = editingClassId === slot.id
            const draftCount = parseStudentLines(
              draftTextById[slot.id] ?? slot.students.join('\n'),
            ).length
            return (
              <button
                key={slot.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setEditingClassId(slot.id)}
                className={`flex min-h-13 items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5 text-base font-extrabold transition-colors ${
                  isSelected
                    ? 'border-accent bg-accent text-accent-ink'
                    : 'border-border bg-surface-alt/70 text-ink hover:bg-surface-alt'
                }`}
              >
                <span>{slot.name}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-black ${
                    isSelected ? 'bg-black/20 text-accent-ink' : 'bg-surface text-muted'
                  }`}
                >
                  {draftCount}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={textareaId} className="text-base font-extrabold text-ink">
            قائمة أسماء التلاميذ (اسم واحد في كل سطر)
          </label>
          <p id={hintId} className="text-sm text-muted">
            الصق قائمة الأسماء هنا لاستبدال قائمة القسم بسرعة، وسيتم تجاهل الأسطر الفارغة.
          </p>
          <textarea
            id={textareaId}
            autoFocus
            rows={9}
            value={currentDraftText}
            aria-describedby={hintId}
            onChange={(e) =>
              setDraftTextById((prev) => ({
                ...prev,
                [editingClassId]: e.target.value,
              }))
            }
            placeholder={'أحمد بن علي\nسارة المنصوري\nيوسف العلمي'}
            dir="rtl"
            className="mt-1 w-full rounded-2xl border-2 border-border bg-canvas px-4 py-3 text-start text-base font-semibold leading-relaxed text-ink placeholder:text-muted/70"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-sm font-bold text-accent-text">
              عدد الأسماء المدخلة: {parsedCurrent.length}
            </span>
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="min-h-10 rounded-xl border border-border-soft px-3 py-1.5 text-sm font-bold text-muted transition-colors hover:bg-surface-alt hover:text-ink"
            >
              استعادة الأسماء الافتراضية
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border-soft px-5 py-4">
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 rounded-2xl border-2 border-border bg-surface-alt px-5 py-2.5 text-base font-extrabold text-ink transition-colors hover:bg-border-soft/40"
        >
          إلغاء
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="min-h-12 flex-1 rounded-2xl bg-accent px-6 py-2.5 text-base font-black text-accent-ink shadow-xs transition-colors hover:bg-accent-hover sm:flex-initial"
        >
          حفظ وتفعيل القسم
        </button>
      </div>
    </div>
  )
}

export function ClassManagerDialog({
  isOpen,
  classes,
  activeClassId,
  onClose,
  onSaveClasses,
}: ClassManagerDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !isOpen) {
      return
    }
    if (!dialog.open) {
      dialog.showModal()
    }
    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }
    const handleClose = () => {
      dialog.returnValue = ''
      onClose()
    }
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || typeof HTMLDialogElement === 'undefined') {
      return
    }
    if ('closedBy' in HTMLDialogElement.prototype) {
      return
    }

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }

    let pressedOutside = false
    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event)
    }
    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event) && dialog.open) {
        dialog.close()
      }
      pressedOutside = false
    }

    dialog.addEventListener('pointerdown', handlePointerDown)
    dialog.addEventListener('pointerup', handlePointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown)
      dialog.removeEventListener('pointerup', handlePointerUp)
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="class-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, unknown>)}
    >
      {isOpen ? (
        <ClassManagerForm
          classes={classes}
          activeClassId={activeClassId}
          titleId={titleId}
          onClose={onClose}
          onSaveClasses={onSaveClasses}
        />
      ) : null}
    </dialog>
  )
}
