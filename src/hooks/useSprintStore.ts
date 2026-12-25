import { useCallback, useEffect, useState } from 'react'
import { gradeFact, markFactSeen } from '../lib/srs'
import { clearMissLoop, scheduleMissLoop } from '../lib/reelQuiz'
import type {
  Grade,
  QuizItem,
  Settings,
  SprintState,
} from '../types'

export const STORAGE_KEY = 'reel-recall-sprint-v1'
export const STATE_VERSION = 1

export const DEFAULT_SETTINGS: Settings = {
  lang: 'en',
  voiceURI: '',
  rate: 1,
  autoplay: true,
  audio: true,
  sfx: true,
}

export function createDefaultState(): SprintState {
  return {
    version: STATE_VERSION,
    progress: {},
    missLoop: [],
    completedReels: [],
    lastReelId: null,
    bestMock: null,
    settings: { ...DEFAULT_SETTINGS },
    updatedAt: Date.now(),
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function sanitizeState(raw: unknown): SprintState {
  const fallback = createDefaultState()
  if (!isObject(raw)) return fallback

  const rawSettings = isObject(raw.settings) ? raw.settings : {}
  const lang = rawSettings.lang === 'bn' ? 'bn' : 'en'
  const rate =
    typeof rawSettings.rate === 'number' && Number.isFinite(rawSettings.rate)
      ? rawSettings.rate
      : 1

  const settings: Settings = {
    lang,
    voiceURI:
      typeof rawSettings.voiceURI === 'string' ? rawSettings.voiceURI : '',
    rate,
    autoplay: rawSettings.autoplay !== false,
    audio: rawSettings.audio !== false,
    sfx: rawSettings.sfx !== false,
  }

  const progress: SprintState['progress'] = {}
  if (isObject(raw.progress)) {
    for (const [id, value] of Object.entries(raw.progress)) {
      if (!isObject(value)) continue
      const num = (key: string, fallbackValue = 0) =>
        typeof value[key] === 'number' && Number.isFinite(value[key])
          ? (value[key] as number)
          : fallbackValue
      progress[id] = {
        box: Math.min(3, Math.max(0, Math.round(num('box')))),
        due: num('due', Date.now()),
        seen: Math.max(0, Math.round(num('seen'))),
        correct: Math.max(0, Math.round(num('correct'))),
        wrong: Math.max(0, Math.round(num('wrong'))),
        lastSeen: num('lastSeen'),
      }
    }
  }

  const missLoop: SprintState['missLoop'] = []
  if (Array.isArray(raw.missLoop)) {
    for (const entry of raw.missLoop) {
      if (!isObject(entry)) continue
      if (entry.kind !== 'mcq' && entry.kind !== 'recall') continue
      if (
        typeof entry.key !== 'string' ||
        typeof entry.refId !== 'string' ||
        typeof entry.dueReelId !== 'string'
      ) {
        continue
      }
      missLoop.push({
        key: entry.key,
        kind: entry.kind,
        refId: entry.refId,
        dueReelId: entry.dueReelId,
        fromReelId:
          typeof entry.fromReelId === 'string' ? entry.fromReelId : '',
        misses:
          typeof entry.misses === 'number' && Number.isFinite(entry.misses)
            ? Math.max(1, Math.round(entry.misses))
            : 1,
      })
    }
  }

  const completedReels = Array.isArray(raw.completedReels)
    ? raw.completedReels.filter((id): id is string => typeof id === 'string')
    : []

  return {
    version: STATE_VERSION,
    progress,
    missLoop,
    completedReels: [...new Set(completedReels)],
    lastReelId: typeof raw.lastReelId === 'string' ? raw.lastReelId : null,
    bestMock:
      typeof raw.bestMock === 'number' && Number.isFinite(raw.bestMock)
        ? raw.bestMock
        : null,
    settings,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
        ? raw.updatedAt
        : Date.now(),
  }
}

export function loadState(): SprintState {
  if (typeof window === 'undefined') return createDefaultState()
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return createDefaultState()
    return sanitizeState(JSON.parse(saved))
  } catch {
    return createDefaultState()
  }
}

export interface SprintActions {
  markSeen: (factId: string) => void
  grade: (factIds: string[], grade: Grade) => void
  completeReel: (reelId: string) => void
  setLastReel: (reelId: string) => void
  scheduleMiss: (item: QuizItem, reelIndex: number) => void
  clearMiss: (key: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  recordMock: (score: number) => void
  resetProgress: () => void
}

export function useSprintStore(): { state: SprintState } & SprintActions {
  const [state, setState] = useState<SprintState>(() => loadState())

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage can be disabled (private mode / full quota). The app still works in memory.
    }
  }, [state])

  const markSeen = useCallback((factId: string) => {
    setState((prev) => {
      const now = Date.now()
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [factId]: markFactSeen(prev.progress[factId], now),
        },
        updatedAt: now,
      }
    })
  }, [])

  const grade = useCallback((factIds: string[], gradeValue: Grade) => {
    setState((prev) => {
      const now = Date.now()
      const nextProgress = { ...prev.progress }
      for (const factId of factIds) {
        nextProgress[factId] = gradeFact(nextProgress[factId], gradeValue, now)
      }
      return { ...prev, progress: nextProgress, updatedAt: now }
    })
  }, [])

  const completeReel = useCallback((reelId: string) => {
    setState((prev) => ({
      ...prev,
      completedReels: prev.completedReels.includes(reelId)
        ? prev.completedReels
        : [...prev.completedReels, reelId],
      updatedAt: Date.now(),
    }))
  }, [])

  const setLastReel = useCallback((reelId: string) => {
    setState((prev) =>
      prev.lastReelId === reelId
        ? prev
        : { ...prev, lastReelId: reelId, updatedAt: Date.now() },
    )
  }, [])

  const scheduleMiss = useCallback((item: QuizItem, reelIndex: number) => {
    setState((prev) => ({
      ...prev,
      missLoop: scheduleMissLoop(prev.missLoop, item, reelIndex),
      updatedAt: Date.now(),
    }))
  }, [])

  const clearMiss = useCallback((key: string) => {
    setState((prev) => ({
      ...prev,
      missLoop: clearMissLoop(prev.missLoop, key),
      updatedAt: Date.now(),
    }))
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => {
      const languageChanged =
        patch.lang !== undefined && patch.lang !== prev.settings.lang
      return {
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
          ...(languageChanged && patch.voiceURI === undefined
            ? { voiceURI: '' }
            : {}),
        },
        updatedAt: Date.now(),
      }
    })
  }, [])

  const recordMock = useCallback((score: number) => {
    setState((prev) => ({
      ...prev,
      bestMock:
        prev.bestMock === null ? score : Math.max(prev.bestMock, score),
      updatedAt: Date.now(),
    }))
  }, [])

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...createDefaultState(),
      settings: prev.settings,
      updatedAt: Date.now(),
    }))
  }, [])

  return {
    state,
    markSeen,
    grade,
    completeReel,
    setLastReel,
    scheduleMiss,
    clearMiss,
    updateSettings,
    recordMock,
    resetProgress,
  }
}
