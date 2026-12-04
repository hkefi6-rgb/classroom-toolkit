export function getEligibleIndices(
  studentCount: number,
  pickedIndices: number[],
  noRepeat: boolean,
): number[] {
  if (studentCount <= 0) {
    return []
  }
  const all = Array.from({ length: studentCount }, (_, index) => index)
  if (!noRepeat) {
    return all
  }
  const pickedSet = new Set(pickedIndices)
  return all.filter((index) => !pickedSet.has(index))
}

export function pickRandomIndex(
  eligibleIndices: number[],
  rng: () => number = Math.random,
): number | null {
  if (eligibleIndices.length === 0) {
    return null
  }
  const idx = Math.min(
    eligibleIndices.length - 1,
    Math.max(0, Math.floor(rng() * eligibleIndices.length)),
  )
  return eligibleIndices[idx]
}

export function buildShuffleSequence(
  studentCount: number,
  finalIndex: number,
  steps = 8,
  rng: () => number = Math.random,
): number[] {
  if (studentCount <= 0) {
    return []
  }
  if (studentCount === 1) {
    return [0]
  }

  const sequence: number[] = []
  let prev = -1
  const frameCount = Math.max(2, steps)

  for (let i = 0; i < frameCount - 1; i++) {
    let candidate = Math.min(studentCount - 1, Math.max(0, Math.floor(rng() * studentCount)))
    if (candidate === prev) {
      candidate = (candidate + 1) % studentCount
    }
    sequence.push(candidate)
    prev = candidate
  }

  if (sequence[sequence.length - 1] === finalIndex) {
    const alt = (finalIndex + 1) % studentCount
    sequence[sequence.length - 1] = alt
  }

  sequence.push(finalIndex)
  return sequence
}
