import { DEFAULT_CLASSES, createDefaultClasses } from '../data/defaultClasses'
import type { ClassSlot, ClassStoreState, PickerStoreState } from '../types'
import { readJson, safeGetItem, safeSetItem, writeJson } from './storage'

export const CLASS_STORE_KEY = 'classroom-toolkit:classes'
export const PICKER_STORE_KEY = 'classroom-toolkit:picker'
export const GROUP_COUNT_KEY = 'classroom-toolkit:group-count'

export function parseStudentLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

function normalizeClasses(rawClasses: unknown): ClassSlot[] {
  const defaults = createDefaultClasses()
  if (!Array.isArray(rawClasses)) {
    return defaults
  }

  const byId = new Map<string, ClassSlot>()
  for (const item of rawClasses) {
    if (
      item &&
      typeof item === 'object' &&
      typeof (item as ClassSlot).id === 'string' &&
      Array.isArray((item as ClassSlot).students)
    ) {
      const slot = item as ClassSlot
      const cleanStudents = slot.students
        .filter((s): s is string => typeof s === 'string')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
      byId.set(slot.id, {
        id: slot.id,
        name: typeof slot.name === 'string' && slot.name.trim() ? slot.name.trim() : slot.id,
        students: cleanStudents,
      })
    }
  }

  return defaults.map((def) => {
    const saved = byId.get(def.id)
    if (!saved) {
      return def
    }
    return {
      id: def.id,
      name: def.name,
      students: saved.students,
    }
  })
}

export function loadClassStore(): ClassStoreState {
  const defaultClasses = createDefaultClasses()
  const fallback: ClassStoreState = {
    activeClassId: defaultClasses[0].id,
    classes: defaultClasses,
  }

  const parsed = readJson<Partial<ClassStoreState> | null>(CLASS_STORE_KEY, null)
  if (!parsed || typeof parsed !== 'object') {
    return fallback
  }

  const classes = normalizeClasses(parsed.classes)
  const validActive =
    typeof parsed.activeClassId === 'string' && classes.some((c) => c.id === parsed.activeClassId)
      ? parsed.activeClassId
      : classes[0].id

  return {
    activeClassId: validActive,
    classes,
  }
}

export function saveClassStore(store: ClassStoreState): void {
  writeJson(CLASS_STORE_KEY, store)
}

export function replaceClassStudents(
  store: ClassStoreState,
  classId: string,
  students: string[],
): ClassStoreState {
  return {
    ...store,
    classes: store.classes.map((slot) =>
      slot.id === classId ? { ...slot, students: [...students] } : slot,
    ),
  }
}

export function restoreDefaultClassStudents(
  store: ClassStoreState,
  classId: string,
): ClassStoreState {
  const defaultSlot = DEFAULT_CLASSES.find((slot) => slot.id === classId)
  if (!defaultSlot) {
    return store
  }
  return replaceClassStudents(store, classId, defaultSlot.students)
}

export function loadPickerStore(): PickerStoreState {
  const fallback: PickerStoreState = {
    noRepeat: false,
    pickedByClass: {},
  }
  const parsed = readJson<Partial<PickerStoreState> | null>(PICKER_STORE_KEY, null)
  if (!parsed || typeof parsed !== 'object') {
    return fallback
  }

  const noRepeat = typeof parsed.noRepeat === 'boolean' ? parsed.noRepeat : false
  const pickedByClass: Record<string, number[]> = {}
  if (parsed.pickedByClass && typeof parsed.pickedByClass === 'object') {
    for (const [classId, indices] of Object.entries(parsed.pickedByClass)) {
      if (Array.isArray(indices)) {
        pickedByClass[classId] = indices.filter(
          (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0,
        )
      }
    }
  }

  return { noRepeat, pickedByClass }
}

export function savePickerStore(store: PickerStoreState): void {
  writeJson(PICKER_STORE_KEY, store)
}

export function loadGroupCount(): number {
  const raw = safeGetItem(GROUP_COUNT_KEY)
  if (!raw) {
    return 2
  }
  const parsed = Number.parseInt(raw, 10)
  if (Number.isNaN(parsed)) {
    return 2
  }
  return Math.min(8, Math.max(2, parsed))
}

export function saveGroupCount(count: number): void {
  const clamped = Math.min(8, Math.max(2, Math.round(count)))
  safeSetItem(GROUP_COUNT_KEY, String(clamped))
}
