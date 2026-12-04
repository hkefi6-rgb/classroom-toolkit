export const TIMER_PRESETS_MINUTES = [1, 3, 5, 10, 15] as const
export const MIN_CUSTOM_MINUTES = 1
export const MAX_CUSTOM_MINUTES = 180

export function clampCustomMinutes(value: number): number | null {
  if (!Number.isFinite(value)) {
    return null
  }
  const rounded = Math.round(value)
  return Math.min(MAX_CUSTOM_MINUTES, Math.max(MIN_CUSTOM_MINUTES, rounded))
}

export function computeRemainingMs(endTimeMs: number, nowMs: number): number {
  return Math.max(0, endTimeMs - nowMs)
}

export function computeProgress(remainingMs: number, totalMs: number): number {
  if (totalMs <= 0) {
    return 0
  }
  return Math.min(1, Math.max(0, remainingMs / totalMs))
}

export function formatTime(remainingMs: number): string {
  const safeMs = Math.max(0, remainingMs)
  const totalSeconds = Math.ceil(safeMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  if (hours > 0) {
    const hh = String(hours).padStart(2, '0')
    return `${hh}:${mm}:${ss}`
  }
  return `${mm}:${ss}`
}
