import { describe, expect, it } from 'vitest'
import { buildReelQuiz } from '../lib/reelQuiz'
import { FACTS, MOCK_QUIZ, QUIZ, REELS } from './gk'

describe('GK data integrity', () => {
  it('has unique facts', () => {
    const ids = FACTS.map((fact) => fact.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(FACTS.length).toBeGreaterThanOrEqual(140)
  })

  it('gives every fact a complete English and Bengali entry', () => {
    for (const fact of FACTS) {
      expect(fact.q.en.trim().length, `${fact.id} q.en`).toBeGreaterThan(0)
      expect(fact.q.bn.trim().length, `${fact.id} q.bn`).toBeGreaterThan(0)
      expect(fact.a.en.trim().length, `${fact.id} a.en`).toBeGreaterThan(0)
      expect(fact.a.bn.trim().length, `${fact.id} a.bn`).toBeGreaterThan(0)
      expect(fact.hook.en.trim().length, `${fact.id} hook.en`).toBeGreaterThan(0)
      expect(fact.hook.bn.trim().length, `${fact.id} hook.bn`).toBeGreaterThan(0)
    }
  })

  it('places every fact in exactly one reel', () => {
    const allIds = new Set(FACTS.map((fact) => fact.id))
    const placement = new Map<string, string[]>()

    for (const reel of REELS) {
      expect(reel.factIds.length, `${reel.id} size`).toBeGreaterThanOrEqual(3)
      expect(reel.factIds.length, `${reel.id} size`).toBeLessThanOrEqual(7)
      expect(new Set(reel.factIds).size, `${reel.id} duplicates`).toBe(
        reel.factIds.length,
      )
      for (const factId of reel.factIds) {
        expect(allIds.has(factId), `${reel.id} -> ${factId}`).toBe(true)
        placement.set(factId, [...(placement.get(factId) ?? []), reel.id])
      }
    }

    for (const factId of allIds) {
      expect(placement.get(factId), `${factId} placement`).toHaveLength(1)
    }
  })

  it('keeps the 20-Q Rapid Mock at exactly 20 questions', () => {
    expect(MOCK_QUIZ).toHaveLength(20)
    for (const question of MOCK_QUIZ) {
      expect(question.id.startsWith('pyq-')).toBe(true)
      expect(QUIZ).toContain(question)
    }
  })

  it('has valid quiz questions', () => {
    expect(QUIZ.length).toBeGreaterThanOrEqual(33)
    const ids = new Set<string>()
    const factIds = new Set(FACTS.map((fact) => fact.id))

    for (const question of QUIZ) {
      expect(ids.has(question.id), `${question.id} duplicate`).toBe(false)
      ids.add(question.id)
      expect(question.opts.length, `${question.id} options`).toBe(4)
      expect(question.ans, `${question.id} answer`).toBeGreaterThanOrEqual(0)
      expect(question.ans, `${question.id} answer`).toBeLessThan(4)
      expect(question.factIds.length).toBeGreaterThan(0)
      for (const factId of question.factIds) {
        expect(factIds.has(factId), `${question.id} -> ${factId}`).toBe(true)
      }
      expect(question.q.bn.trim().length).toBeGreaterThan(0)
      expect(question.exp.bn.trim().length).toBeGreaterThan(0)
      for (const option of question.opts) {
        expect(option.bn.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('gives every reel at least two quiz checks', () => {
    for (const reel of REELS) {
      const items = buildReelQuiz(reel)
      expect(items.length, reel.id).toBeGreaterThanOrEqual(2)
      expect(new Set(items.map((item) => item.key)).size).toBe(items.length)
    }
  })
})
