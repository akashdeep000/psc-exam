import { FACT_BY_ID, QUIZ, QUIZ_BY_ID, REELS } from '../data/gk'
import type {
  Fact,
  MissLoopItem,
  QuizItem,
  QuizQuestion,
  Reel,
} from '../types'

export function recallKey(factId: string): string {
  return `recall:${factId}`
}

export function mcqKey(questionId: string): string {
  return `mcq:${questionId}`
}

export function makeMcqItem(
  question: QuizQuestion,
  isMissLoop = false,
): QuizItem {
  return {
    kind: 'mcq',
    key: mcqKey(question.id),
    id: question.id,
    question,
    factIds: question.factIds,
    isMissLoop,
  }
}

export function makeRecallItem(fact: Fact, isMissLoop = false): QuizItem {
  return {
    kind: 'recall',
    key: recallKey(fact.id),
    id: fact.id,
    fact,
    factIds: [fact.id],
    isMissLoop,
  }
}

/**
 * Two quiz checks per reel:
 * 1. Every curated MCQ that belongs to this reel (max 2).
 * 2. Self-graded recall from the reel's facts to fill up to 2 items.
 */
function buildBaseReelQuiz(reel: Reel): QuizItem[] {
  const items: QuizItem[] = []

  for (const question of QUIZ) {
    if (items.length >= 2) break
    if (question.factIds.some((factId) => reel.factIds.includes(factId))) {
      items.push(makeMcqItem(question))
    }
  }

  const coveredFactIds = new Set(items.flatMap((item) => item.factIds))
  const candidateIds = [
    ...reel.factIds,
    ...[...reel.factIds].reverse(),
  ]

  for (const factId of candidateIds) {
    if (items.length >= 2) break
    if (coveredFactIds.has(factId)) continue
    const fact = FACT_BY_ID[factId]
    if (!fact) continue
    items.push(makeRecallItem(fact))
    coveredFactIds.add(factId)
  }

  return items
}

function missLoopToItem(entry: MissLoopItem): QuizItem | null {
  if (entry.kind === 'mcq') {
    const question = QUIZ_BY_ID[entry.refId]
    return question ? makeMcqItem(question, true) : null
  }
  const fact = FACT_BY_ID[entry.refId]
  return fact ? makeRecallItem(fact, true) : null
}

/**
 * Miss-Loop items due on this reel come first, then the reel's own two checks.
 * Keys are de-duplicated so the same thing is never asked twice in one quiz.
 */
export function buildReelQuiz(
  reel: Reel,
  missLoop: MissLoopItem[] = [],
): QuizItem[] {
  const due = missLoop
    .filter((entry) => entry.dueReelId === reel.id)
    .sort((a, b) => b.misses - a.misses)
    .map(missLoopToItem)
    .filter((item): item is QuizItem => item !== null)

  const seen = new Set(due.map((item) => item.key))
  const result = [...due]

  for (const item of buildBaseReelQuiz(reel)) {
    if (seen.has(item.key)) continue
    seen.add(item.key)
    result.push(item)
  }

  return result
}

/**
 * A missed item returns exactly two reels later (wrapping around at the end).
 * Missing it again pushes it two reels later from the current reel.
 */
export function scheduleMissLoop(
  current: MissLoopItem[],
  item: QuizItem,
  currentReelIndex: number,
  reels: Reel[] = REELS,
): MissLoopItem[] {
  if (reels.length === 0) return current
  const safeIndex = ((currentReelIndex % reels.length) + reels.length) % reels.length
  const dueReel = reels[(safeIndex + 2) % reels.length]
  const fromReel = reels[safeIndex]
  const existing = current.find((entry) => entry.key === item.key)
  const next: MissLoopItem = {
    key: item.key,
    kind: item.kind,
    refId: item.kind === 'mcq' ? item.question.id : item.fact.id,
    dueReelId: dueReel.id,
    fromReelId: fromReel.id,
    misses: (existing?.misses ?? 0) + 1,
  }
  return [...current.filter((entry) => entry.key !== item.key), next]
}

export function clearMissLoop(
  current: MissLoopItem[],
  key: string,
): MissLoopItem[] {
  return current.filter((entry) => entry.key !== key)
}

export function missLoopCountForReel(
  missLoop: MissLoopItem[],
  reelId: string,
): number {
  return missLoop.filter((entry) => entry.dueReelId === reelId).length
}
