import { describe, expect, it } from 'vitest'
import {
  MAX_CUSTOM_MINUTES,
  MIN_CUSTOM_MINUTES,
  TIMER_PRESETS_MINUTES,
  clampCustomMinutes,
  computeProgress,
  computeRemainingMs,
  formatTime,
} from '../lib/timer'

describe('timer helpers', () => {
  it('exposes the required preset minutes', () => {
    expect(TIMER_PRESETS_MINUTES).toEqual([1, 3, 5, 10, 15])
  })

  it('formats remaining milliseconds using ceil seconds as MM:SS and HH:MM:SS', () => {
    expect(formatTime(0)).toBe('00:00')
    expect(formatTime(1)).toBe('00:01')
    expect(formatTime(1200)).toBe('00:02')
    expect(formatTime(60_000)).toBe('01:00')
    expect(formatTime(300_000)).toBe('05:00')
    expect(formatTime(3_600_000)).toBe('01:00:00')
    expect(formatTime(-500)).toBe('00:00')
  })

  it('computes wall-clock remaining ms without going negative', () => {
    expect(computeRemainingMs(10_000, 3_500)).toBe(6_500)
    expect(computeRemainingMs(10_000, 12_000)).toBe(0)
  })

  it('computes progress ratio clamped between 0 and 1', () => {
    expect(computeProgress(30_000, 60_000)).toBe(0.5)
    expect(computeProgress(0, 60_000)).toBe(0)
    expect(computeProgress(80_000, 60_000)).toBe(1)
    expect(computeProgress(1000, 0)).toBe(0)
  })

  it('validates and clamps custom minutes', () => {
    expect(clampCustomMinutes(NaN)).toBeNull()
    expect(clampCustomMinutes(0)).toBe(MIN_CUSTOM_MINUTES)
    expect(clampCustomMinutes(12)).toBe(12)
    expect(clampCustomMinutes(250)).toBe(MAX_CUSTOM_MINUTES)
  })
})
