import { describe, expect, it, vi } from 'vitest'
import {
  CLASS_STORE_KEY,
  GROUP_COUNT_KEY,
  PICKER_STORE_KEY,
  loadClassStore,
  loadGroupCount,
  loadPickerStore,
  parseStudentLines,
  replaceClassStudents,
  restoreDefaultClassStudents,
  saveClassStore,
  saveGroupCount,
  savePickerStore,
} from '../lib/classes'
import { DEFAULT_CLASSES } from '../data/defaultClasses'

describe('parseStudentLines', () => {
  it('splits CRLF and LF lines, trims whitespace, ignores empty lines, and preserves duplicates', () => {
    const raw = '  أحمد  \r\n\r\n   \nسارة\nمحمد\r\nمحمد \n  '
    expect(parseStudentLines(raw)).toEqual(['أحمد', 'سارة', 'محمد', 'محمد'])
  })

  it('returns an empty array for blank input', () => {
    expect(parseStudentLines('   \n\r\n  ')).toEqual([])
  })
})

describe('class store persistence', () => {
  it('returns default Grade 4 and Grade 5 slots with 8 students each when storage is empty', () => {
    const store = loadClassStore()
    expect(store.activeClassId).toBe('grade-4')
    expect(store.classes).toHaveLength(2)
    expect(store.classes[0].name).toBe('السنة الرابعة')
    expect(store.classes[0].students).toHaveLength(8)
    expect(store.classes[1].name).toBe('السنة الخامسة')
    expect(store.classes[1].students).toHaveLength(8)
  })

  it('persists and reloads updated class lists and active class', () => {
    const initial = loadClassStore()
    const updated = replaceClassStudents(initial, 'grade-5', ['طارق', 'ندى'])
    const withActive = { ...updated, activeClassId: 'grade-5' }
    saveClassStore(withActive)

    const reloaded = loadClassStore()
    expect(reloaded.activeClassId).toBe('grade-5')
    expect(reloaded.classes.find((c) => c.id === 'grade-5')?.students).toEqual(['طارق', 'ندى'])
    expect(reloaded.classes.find((c) => c.id === 'grade-4')?.students).toHaveLength(8)
  })

  it('recovers cleanly from corrupted JSON or missing default slots in localStorage', () => {
    localStorage.setItem(CLASS_STORE_KEY, '{broken json')
    const recovered = loadClassStore()
    expect(recovered.activeClassId).toBe('grade-4')
    expect(recovered.classes).toHaveLength(2)

    localStorage.setItem(
      CLASS_STORE_KEY,
      JSON.stringify({ activeClassId: 'unknown', classes: [{ id: 'grade-4', name: 'X', students: ['زيد'] }] }),
    )
    const merged = loadClassStore()
    expect(merged.activeClassId).toBe('grade-4')
    expect(merged.classes.map((c) => c.id)).toEqual(['grade-4', 'grade-5'])
    expect(merged.classes[0].students).toEqual(['زيد'])
    expect(merged.classes[1].students).toEqual(DEFAULT_CLASSES[1].students)
  })

  it('handles blocked localStorage SecurityError without throwing', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })

    const store = loadClassStore()
    expect(store.classes).toHaveLength(2)
    expect(() => saveClassStore(store)).not.toThrow()
  })

  it('restores default students for a specific class slot', () => {
    const initial = loadClassStore()
    const modified = replaceClassStudents(initial, 'grade-4', ['تلميذ واحد'])
    const restored = restoreDefaultClassStudents(modified, 'grade-4')
    expect(restored.classes[0].students).toEqual(DEFAULT_CLASSES[0].students)
  })
})

describe('picker and group count persistence', () => {
  it('loads default picker state and persists updates safely', () => {
    expect(loadPickerStore()).toEqual({ noRepeat: false, pickedByClass: {} })
    savePickerStore({ noRepeat: true, pickedByClass: { 'grade-4': [0, 3] } })
    expect(loadPickerStore()).toEqual({ noRepeat: true, pickedByClass: { 'grade-4': [0, 3] } })

    localStorage.setItem(PICKER_STORE_KEY, 'not-json')
    expect(loadPickerStore()).toEqual({ noRepeat: false, pickedByClass: {} })
  })

  it('clamps and persists group count between 2 and 8', () => {
    expect(loadGroupCount()).toBe(2)
    saveGroupCount(5)
    expect(loadGroupCount()).toBe(5)

    localStorage.setItem(GROUP_COUNT_KEY, '99')
    expect(loadGroupCount()).toBe(8)
    localStorage.setItem(GROUP_COUNT_KEY, '1')
    expect(loadGroupCount()).toBe(2)
  })
})
