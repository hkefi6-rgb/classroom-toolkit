export const MIN_GROUPS = 2
export const MAX_GROUPS = 8

function shuffleCopy<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.max(0, Math.floor(rng() * (i + 1))))
    const temp = copy[i]
    copy[i] = copy[j]
    copy[j] = temp
  }
  return copy
}

function partitionsEqual(a: string[][], b: string[][]): boolean {
  if (a.length !== b.length) {
    return false
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i].length !== b[i].length) {
      return false
    }
    for (let j = 0; j < a[i].length; j++) {
      if (a[i][j] !== b[i][j]) {
        return false
      }
    }
  }
  return true
}

export function splitIntoGroups(
  students: readonly string[],
  requestedGroupCount: number,
  rng: () => number = Math.random,
  previousGroups?: string[][],
): string[][] {
  if (students.length === 0) {
    return []
  }

  const clampedRequested = Math.min(MAX_GROUPS, Math.max(MIN_GROUPS, Math.round(requestedGroupCount)))
  const actualGroupCount = Math.min(clampedRequested, students.length)

  const build = (): string[][] => {
    const shuffled = shuffleCopy(students, rng)
    const groups: string[][] = Array.from({ length: actualGroupCount }, () => [])
    for (let i = 0; i < shuffled.length; i++) {
      groups[i % actualGroupCount].push(shuffled[i])
    }
    return groups
  }

  let candidate = build()
  if (previousGroups && students.length > 1) {
    for (let attempt = 0; attempt < 5; attempt++) {
      if (!partitionsEqual(candidate, previousGroups)) {
        break
      }
      candidate = build()
    }
  }
  return candidate
}
