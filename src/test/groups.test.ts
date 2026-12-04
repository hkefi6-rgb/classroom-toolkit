import { describe, expect, it } from 'vitest'
import { splitIntoGroups } from '../lib/groups'

describe('splitIntoGroups', () => {
  it('returns empty array when class has no students', () => {
    expect(splitIntoGroups([], 4)).toEqual([])
  })

  it('splits 8 students into balanced groups for counts 2 through 8', () => {
    const students = ['1', '2', '3', '4', '5', '6', '7', '8']
    for (let count = 2; count <= 8; count++) {
      const groups = splitIntoGroups(students, count)
      expect(groups).toHaveLength(count)
      const sizes = groups.map((g) => g.length)
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
      expect(groups.flat().sort()).toEqual([...students].sort())
    }
  })

  it('caps actual group count to student count when students < requested groups', () => {
    const students = ['أحمد', 'سارة', 'يوسف']
    const groups = splitIntoGroups(students, 5)
    expect(groups).toHaveLength(3)
    expect(groups.every((g) => g.length === 1)).toBe(true)
    expect(groups.flat().sort()).toEqual([...students].sort())
  })

  it('preserves duplicate names across groups without dropping entries', () => {
    const students = ['محمد', 'محمد', 'سارة', 'ريم']
    const groups = splitIntoGroups(students, 2)
    expect(groups).toHaveLength(2)
    expect(groups.flat().sort()).toEqual(['ريم', 'سارة', 'محمد', 'محمد'])
  })

  it('clamps requested group counts below 2 or above 8', () => {
    const students = Array.from({ length: 10 }, (_, i) => `تلميذ ${i + 1}`)
    expect(splitIntoGroups(students, 1)).toHaveLength(2)
    expect(splitIntoGroups(students, 12)).toHaveLength(8)
  })
})
