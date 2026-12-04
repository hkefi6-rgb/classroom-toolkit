import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { playChime, unlockAudio } from '../lib/chime'
import {
  MAX_CUSTOM_MINUTES,
  MIN_CUSTOM_MINUTES,
  TIMER_PRESETS_MINUTES,
  clampCustomMinutes,
  computeProgress,
  computeRemainingMs,
  formatTime,
} from '../lib/timer'
import { PauseIcon, PlayIcon, ResetIcon, VolumeOffIcon, VolumeOnIcon } from './Icons'

interface TimerTabProps {
  onRunningBadgeChange: (badge: string | null) => void
}

const DEFAULT_MINUTES = 5
const RING_RADIUS = 110
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function presetLabel(minutes: number): string {
  if (minutes === 1) return '1 دقيقة'
  if (minutes <= 10) return `${minutes} دقائق`
  return `${minutes} دقيقة`
}

export function TimerTab({ onRunningBadgeChange }: TimerTabProps) {
  const [totalMs, setTotalMs] = useState(DEFAULT_MINUTES * 60_000)
  const [remainingMs, setRemainingMs] = useState(DEFAULT_MINUTES * 60_000)
  const [selectedPreset, setSelectedPreset] = useState<number | null>(DEFAULT_MINUTES)
  const [customMinutesInput, setCustomMinutesInput] = useState('7')
  const [isRunning, setIsRunning] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)

  const endTimeRef = useRef<number>(0)
  const customInputId = useId()
  const customHintId = useId()

  useEffect(() => {
    if (!isRunning) {
      return
    }

    const tick = () => {
      const next = computeRemainingMs(endTimeRef.current, Date.now())
      setRemainingMs(next)
      if (next === 0) {
        setIsRunning(false)
        setIsFinished(true)
        if (soundEnabled) {
          playChime()
        }
      }
    }

    tick()
    const intervalId = window.setInterval(tick, 100)
    return () => window.clearInterval(intervalId)
  }, [isRunning, soundEnabled])

  useEffect(() => {
    onRunningBadgeChange(isRunning ? formatTime(remainingMs) : null)
  }, [isRunning, remainingMs, onRunningBadgeChange])

  const applyDurationMinutes = (minutes: number, presetValue: number | null) => {
    const nextMs = minutes * 60_000
    setIsRunning(false)
    setIsFinished(false)
    setTotalMs(nextMs)
    setRemainingMs(nextMs)
    setSelectedPreset(presetValue)
  }

  const handleCustomSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = Number.parseInt(customMinutesInput, 10)
    const clamped = clampCustomMinutes(parsed)
    if (clamped === null) {
      return
    }
    setCustomMinutesInput(String(clamped))
    const matchingPreset = TIMER_PRESETS_MINUTES.find((m) => m === clamped) ?? null
    applyDurationMinutes(clamped, matchingPreset)
  }

  const handleStartOrPause = () => {
    if (isRunning) {
      setRemainingMs(computeRemainingMs(endTimeRef.current, Date.now()))
      setIsRunning(false)
      return
    }

    unlockAudio()
    const baseMs = remainingMs > 0 ? remainingMs : totalMs
    if (remainingMs <= 0) {
      setRemainingMs(totalMs)
    }
    endTimeRef.current = Date.now() + baseMs
    setIsFinished(false)
    setIsRunning(true)
  }

  const handleReset = () => {
    setIsRunning(false)
    setIsFinished(false)
    setRemainingMs(totalMs)
  }

  const progress = computeProgress(remainingMs, totalMs)
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress)
  const isUrgent = isRunning && remainingMs > 0 && remainingMs <= 10_000
  const formattedTime = formatTime(remainingMs)

  const statusText = isFinished
    ? 'انتهى الوقت!'
    : isRunning
      ? 'قيد التشغيل'
      : remainingMs < totalMs
        ? 'متوقف مؤقتاً'
        : 'جاهز للبدء'

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3.5 sm:gap-4">
      {/* Quick presets */}
      <section aria-label="مدد سريعة للمؤقت" className="rounded-3xl border border-border-soft bg-surface p-3.5 shadow-xs sm:p-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {TIMER_PRESETS_MINUTES.map((minutes) => {
            const isSelected = selectedPreset === minutes
            return (
              <button
                key={minutes}
                type="button"
                aria-pressed={isSelected}
                onClick={() => applyDurationMinutes(minutes, minutes)}
                className={`min-h-12 min-w-16 rounded-2xl border-2 px-3.5 py-2 text-sm font-extrabold transition-colors sm:px-4 sm:text-base ${
                  isSelected
                    ? 'border-accent bg-accent text-accent-ink shadow-xs'
                    : 'border-border bg-surface-alt/60 text-ink hover:bg-surface-alt'
                }`}
              >
                {presetLabel(minutes)}
              </button>
            )
          })}
        </div>

        <form
          onSubmit={handleCustomSubmit}
          className="mt-3 flex flex-wrap items-center justify-center gap-2.5 border-t border-border-soft pt-3"
        >
          <div className="flex flex-col gap-0.5">
            <label htmlFor={customInputId} className="text-sm font-bold text-ink">
              مدة مخصصة (بالدقائق)
            </label>
            <span id={customHintId} className="text-xs text-muted">
              من {MIN_CUSTOM_MINUTES} إلى {MAX_CUSTOM_MINUTES} دقيقة
            </span>
          </div>
          <input
            id={customInputId}
            type="number"
            inputMode="numeric"
            min={MIN_CUSTOM_MINUTES}
            max={MAX_CUSTOM_MINUTES}
            value={customMinutesInput}
            aria-describedby={customHintId}
            onChange={(e) => setCustomMinutesInput(e.target.value)}
            dir="ltr"
            className="min-h-12 w-22 rounded-2xl border-2 border-border bg-canvas px-3 py-1.5 text-center text-lg font-extrabold tabular-nums text-ink"
          />
          <button
            type="submit"
            className="min-h-12 rounded-2xl border-2 border-border bg-surface-alt px-4 py-1.5 text-base font-extrabold text-ink transition-colors hover:bg-border-soft/40"
          >
            تعيين
          </button>
        </form>
      </section>

      {/* Large visual countdown ring */}
      <section className="flex flex-col items-center justify-center rounded-3xl border border-border-soft bg-surface px-4 py-4 shadow-xs sm:py-5">
        <div className="relative flex items-center justify-center">
          <svg
            viewBox="0 0 260 260"
            className="size-52 sm:size-60 md:size-64"
            aria-hidden="true"
          >
            <circle
              cx="130"
              cy="130"
              r={RING_RADIUS}
              fill="none"
              stroke="var(--bg-surface-alt)"
              strokeWidth="16"
            />
            <circle
              cx="130"
              cy="130"
              r={RING_RADIUS}
              fill="none"
              stroke={
                isFinished
                  ? 'var(--tone-danger)'
                  : isUrgent
                    ? 'var(--tone-warm)'
                    : 'var(--brand-accent)'
              }
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 130 130)"
              style={{ transition: 'stroke-dashoffset 100ms linear, stroke 200ms ease' }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <span
              data-testid="timer-readout"
              dir="ltr"
              className={`timer-readout font-black tracking-tight ${
                isFinished ? 'text-danger' : isUrgent ? 'text-warm' : 'text-ink'
              }`}
            >
              {formattedTime}
            </span>
            <span
              className={`mt-1.5 inline-flex items-center rounded-full px-3 py-0.5 text-xs font-extrabold sm:text-sm ${
                isFinished
                  ? 'bg-danger-soft text-danger-ink'
                  : isUrgent
                    ? 'bg-warm-soft text-warm-ink'
                    : isRunning
                      ? 'bg-accent-soft text-accent-text'
                      : 'bg-surface-alt text-muted'
              }`}
            >
              {statusText}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-4 flex w-full max-w-md flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleStartOrPause}
            className={`inline-flex min-h-13 flex-1 basis-36 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-lg font-black shadow-xs transition-colors sm:text-xl ${
              isRunning
                ? 'border-2 border-warm bg-warm-soft text-warm-ink hover:opacity-90'
                : 'bg-accent text-accent-ink hover:bg-accent-hover'
            }`}
          >
            {isRunning ? (
              <>
                <PauseIcon className="size-6 shrink-0" />
                <span>إيقاف مؤقت</span>
              </>
            ) : (
              <>
                <PlayIcon className="size-6 shrink-0" />
                <span>ابدأ</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl border-2 border-border bg-surface-alt px-4 py-2.5 text-base font-extrabold text-ink transition-colors hover:bg-border-soft/40 sm:text-lg"
          >
            <ResetIcon className="size-5 shrink-0" />
            <span>إعادة ضبط</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            aria-pressed={soundEnabled}
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-sm font-bold text-ink transition-colors hover:bg-surface-alt"
          >
            {soundEnabled ? (
              <VolumeOnIcon className="size-5 text-accent-text" />
            ) : (
              <VolumeOffIcon className="size-5 text-muted" />
            )}
            <span>{soundEnabled ? 'التنبيه الصوتي مفعّل' : 'التنبيه الصوتي مكتوم'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              unlockAudio()
              playChime()
            }}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-border-soft px-3.5 py-2 text-sm font-bold text-muted transition-colors hover:bg-surface-alt hover:text-ink"
          >
            <span>تجربة الصوت</span>
          </button>
        </div>

        <div role="status" aria-live="polite" className="visually-hidden">
          {isFinished ? 'انتهى وقت المؤقت!' : ''}
        </div>
      </section>
    </div>
  )
}
