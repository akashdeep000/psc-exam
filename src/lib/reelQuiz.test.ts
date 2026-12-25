import { describe, expect, it } from 'vitest'
import { REELS } from '../data/gk'
import {
  buildReelQuiz,
  clearMissLoop,
  makeRecallItem,
  scheduleMissLoop,
} from './reelQuiz'
import { FACT_BY_ID } from '../data/gk'

describe('Miss-Loop', () => {
  it('brings a missed item back exactly two reels later', () => {
    const fromReel = REELS[0]
    const dueReel = REELS[2]
    const item = buildReelQuiz(fromReel)[0]
    const queue = scheduleMissLoop([], item, 0)

    expect(queue).toHaveLength(1)
    expect(queue[0].dueReelId).toBe(dueReel.id)
    expect(queue[0].key).toBe(item.key)
    expect(queue[0].misses).toBe(1)

    const dueQuiz = buildReelQuiz(dueReel, queue)
    expect(dueQuiz[0].key).toBe(item.key)
    expect(dueQuiz[0].isMissLoop).toBe(true)
    expect(dueQuiz.filter((q) => q.key === item.key)).toHaveLength(1)
  })

  it('wraps around after the last reel', () => {
    const lastIndex = REELS.length - 1
    const item = makeRecallItem(FACT_BY_ID[REELS[lastIndex].factIds[0]])
    const queue = scheduleMissLoop([], item, lastIndex)
    expect(queue[0].dueReelId).toBe(REELS[(lastIndex + 2) % REELS.length].id)
  })

  it('pushes the item two reels later again when re-missed', () => {
    const item = makeRecallItem(FACT_BY_ID[REELS[0].factIds[0]])
    let queue = scheduleMissLoop([], item, 0)
    expect(queue[0].dueReelId).toBe(REELS[2].id)

    // The learner meets it again on reel index 2 and misses it again.
    queue = scheduleMissLoop(queue, item, 2)
    expect(queue).toHaveLength(1)
    expect(queue[0].dueReelId).toBe(REELS[4].id)
    expect(queue[0].misses).toBe(2)
  })

  it('clears a Miss-Loop item after it is answered correctly', () => {
    const item = makeRecallItem(FACT_BY_ID[REELS[0].factIds[0]])
    const queue = scheduleMissLoop([], item, 0)
    expect(clearMissLoop(queue, item.key)).toEqual([])
  })
})
