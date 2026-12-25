import { describe, expect, it } from 'vitest'
import {
  BOX_INTERVALS_MS,
  accuracy,
  gradeFact,
  isDue,
  isMastered,
  isWeak,
  markFactSeen,
} from './srs'

const NOW = 1_800_000_000_000

describe('spaced repetition for a few-hour sprint', () => {
  it('uses short intervals (1m, 8m, 30m, 2h)', () => {
    expect(BOX_INTERVALS_MS).toEqual([
      60_000,
      8 * 60_000,
      30 * 60_000,
      2 * 60 * 60_000,
    ])
  })

  it('grades Again as box 0 and counts it wrong', () => {
    const result = gradeFact(undefined, 'again', NOW)
    expect(result.box).toBe(0)
    expect(result.wrong).toBe(1)
    expect(result.correct).toBe(0)
    expect(result.due).toBe(NOW + BOX_INTERVALS_MS[0])
    expect(isWeak(result)).toBe(true)
    expect(isMastered(result)).toBe(false)
  })

  it('grades Hard as box 1', () => {
    const result = gradeFact(undefined, 'hard', NOW)
    expect(result.box).toBe(1)
    expect(result.due).toBe(NOW + BOX_INTERVALS_MS[1])
    expect(result.correct).toBe(1)
  })

  it('grades Good as box 2 and Easy as box 3', () => {
    const good = gradeFact(undefined, 'good', NOW)
    expect(good.box).toBe(2)
    expect(good.due).toBe(NOW + BOX_INTERVALS_MS[2])
    expect(isMastered(good)).toBe(true)

    const easy = gradeFact(undefined, 'easy', NOW)
    expect(easy.box).toBe(3)
    expect(easy.due).toBe(NOW + BOX_INTERVALS_MS[3])
  })

  it('counts watching as exposure without raising the box', () => {
    const seen = markFactSeen(undefined, NOW)
    expect(seen.seen).toBe(1)
    expect(seen.box).toBe(0)
    expect(isMastered(seen)).toBe(false)
  })

  it('marks a fact due once its due time has passed', () => {
    const good = gradeFact(undefined, 'good', NOW)
    expect(isDue(good, NOW + 1)).toBe(false)
    expect(isDue(good, NOW + BOX_INTERVALS_MS[2])).toBe(true)
    expect(isDue(good, NOW + BOX_INTERVALS_MS[2] + 1)).toBe(true)
  })

  it('computes accuracy from correct and wrong answers', () => {
    let progress = gradeFact(undefined, 'good', NOW)
    progress = gradeFact(progress, 'again', NOW + 10)
    expect(accuracy(progress)).toBe(0.5)
    expect(isWeak(progress)).toBe(true)
  })
})
