import { describe, expect, it } from 'vitest'
import { buildShuffleSequence, getEligibleIndices, pickRandomIndex } from '../lib/picker'

describe('random picker helpers', () => {
  it('returns all student indices when noRepeat is disabled', () => {
    expect(getEligibleIndices(5, [0, 1, 2], false)).toEqual([0, 1, 2, 3, 4])
  })

  it('excludes previously picked indices by index so duplicate names are still individually selectable', () => {
    expect(getEligibleIndices(4, [0, 2], true)).toEqual([1, 3])
    expect(getEligibleIndices(3, [0, 1, 2], true)).toEqual([])
  })

  it('picks an eligible index deterministically when given a custom rng', () => {
    expect(pickRandomIndex([2, 4, 6], () => 0)).toBe(2)
    expect(pickRandomIndex([2, 4, 6], () => 0.99)).toBe(6)
    expect(pickRandomIndex([], () => 0.5)).toBeNull()
  })

  it('builds a shuffle sequence ending on the final index without consecutive duplicates', () => {
    const seq = buildShuffleSequence(6, 4, 8, () => 0.25)
    expect(seq.length).toBeGreaterThanOrEqual(2)
    expect(seq[seq.length - 1]).toBe(4)
    for (let i = 1; i < seq.length; i++) {
      expect(seq[i]).not.toBe(seq[i - 1])
    }
  })

  it('handles single-student class cleanly', () => {
    expect(buildShuffleSequence(1, 0, 8)).toEqual([0])
    expect(buildShuffleSequence(0, 0, 8)).toEqual([])
  })
})
