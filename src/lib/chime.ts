let sharedAudioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null
  }
  if (sharedAudioCtx) {
    return sharedAudioCtx
  }
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) {
    return null
  }
  try {
    sharedAudioCtx = new AudioCtx()
    return sharedAudioCtx
  } catch {
    return null
  }
}

export function unlockAudio(): void {
  const ctx = getAudioContext()
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {})
  }
}

export function playChime(): void {
  const ctx = getAudioContext()
  if (!ctx) {
    return
  }

  const triggerNotes = () => {
    const now = ctx.currentTime
    // Gentle C-major bell arpeggio (C5 -> E5 -> G5 -> C6)
    const notes = [
      { freq: 523.25, delay: 0, duration: 0.55 },
      { freq: 659.25, delay: 0.16, duration: 0.6 },
      { freq: 783.99, delay: 0.32, duration: 0.7 },
      { freq: 1046.5, delay: 0.48, duration: 1.05 },
    ]

    for (const note of notes) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(note.freq, now + note.delay)

      gain.gain.setValueAtTime(0.0001, now + note.delay)
      gain.gain.exponentialRampToValueAtTime(0.18, now + note.delay + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.duration)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + note.delay)
      osc.stop(now + note.delay + note.duration + 0.05)
    }
  }

  if (ctx.state === 'suspended') {
    void ctx.resume().then(triggerNotes).catch(() => {})
  } else {
    triggerNotes()
  }
}
