import type { FactProgress, Grade } from '../types'

export const MINUTE = 60_000
export const HOUR = 60 * MINUTE

/**
 * Box 0 → 1 min, box 1 → 8 min, box 2 → 30 min, box 3 → 2 hours.
 * The intervals are deliberately short: this app is built for a few-hour cram,
 * not a multi-week course.
 */
export const BOX_INTERVALS_MS = [1 * MINUTE, 8 * MINUTE, 30 * MINUTE, 2 * HOUR]

export function createFactProgress(now = Date.now()): FactProgress {
  return {
    box: 0,
    due: now,
    seen: 0,
    correct: 0,
    wrong: 0,
    lastSeen: 0,
  }
}

/** Watching a fact counts as exposure, not mastery. It does not raise the box. */
export function markFactSeen(
  previous: FactProgress | undefined,
  now = Date.now(),
): FactProgress {
  const base = previous ?? createFactProgress(now)
  return {
    ...base,
    seen: base.seen + 1,
    lastSeen: now,
  }
}

export function gradeFact(
  previous: FactProgress | undefined,
  grade: Grade,
  now = Date.now(),
): FactProgress {
  const base = previous ?? createFactProgress(now)
  let box: number

  switch (grade) {
    case 'again':
      box = 0
      break
    case 'hard':
      box = 1
      break
    case 'good':
      box = Math.min(3, Math.max(2, base.box + 1))
      break
    case 'easy':
      box = 3
      break
  }

  return {
    ...base,
    box,
    due: now + BOX_INTERVALS_MS[box],
    seen: base.seen + 1,
    correct: base.correct + (grade === 'again' ? 0 : 1),
    wrong: base.wrong + (grade === 'again' ? 1 : 0),
    lastSeen: now,
  }
}

export function isMastered(progress: FactProgress | undefined): boolean {
  return progress !== undefined && progress.box >= 2 && progress.correct > 0
}

export function isWeak(progress: FactProgress | undefined): boolean {
  if (!progress || progress.seen === 0) return false
  return progress.box === 0 || (progress.wrong > 0 && progress.correct <= progress.wrong)
}

export function isDue(
  progress: FactProgress | undefined,
  now = Date.now(),
): boolean {
  return progress !== undefined && progress.seen > 0 && progress.due <= now && progress.box < 3
}

export function accuracy(progress: FactProgress | undefined): number {
  if (!progress || progress.correct + progress.wrong === 0) return 0
  return progress.correct / (progress.correct + progress.wrong)
}

export function formatInterval(ms: number): string {
  if (ms >= HOUR) return `${Math.round(ms / HOUR)}h`
  if (ms >= MINUTE) return `${Math.round(ms / MINUTE)}m`
  return `${Math.round(ms / 1000)}s`
}
