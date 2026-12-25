import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  createDefaultState,
  sanitizeState,
} from './useSprintStore'

describe('saved sprint state', () => {
  it('falls back to a clean state for garbage input', () => {
    const state = sanitizeState('not-an-object')
    expect(state.progress).toEqual({})
    expect(state.missLoop).toEqual([])
    expect(state.completedReels).toEqual([])
    expect(state.bestMock).toBeNull()
    expect(state.settings).toEqual(DEFAULT_SETTINGS)
  })

  it('merges partial settings with defaults', () => {
    const state = sanitizeState({
      settings: { lang: 'bn', rate: 1.25, autoplay: false },
      progress: {
        wb26_gov: { box: 2, due: 123, seen: 2, correct: 1, wrong: 1, lastSeen: 99 },
        bad: { box: 'oops' },
      },
      missLoop: [
        {
          key: 'mcq:pyq-01',
          kind: 'mcq',
          refId: 'pyq-01',
          dueReelId: 'reel-wbmap',
          fromReelId: 'reel-wb26',
          misses: 2,
        },
        { key: 'broken' },
      ],
      completedReels: ['reel-wb26', 'reel-wb26', 7],
      lastReelId: 'reel-wbmap',
      bestMock: 14.5,
    })

    expect(state.settings).toEqual({
      lang: 'bn',
      voiceURI: '',
      rate: 1.25,
      autoplay: false,
      audio: true,
      sfx: true,
    })
    expect(state.progress.wb26_gov).toEqual({
      box: 2,
      due: 123,
      seen: 2,
      correct: 1,
      wrong: 1,
      lastSeen: 99,
    })
    expect(state.progress.bad).toBeDefined()
    expect(state.progress.bad.box).toBe(0)
    expect(state.missLoop).toHaveLength(1)
    expect(state.missLoop[0].misses).toBe(2)
    expect(state.completedReels).toEqual(['reel-wb26'])
    expect(state.lastReelId).toBe('reel-wbmap')
    expect(state.bestMock).toBe(14.5)
  })

  it('creates independent default states', () => {
    const a = createDefaultState()
    const b = createDefaultState()
    a.completedReels.push('x')
    expect(b.completedReels).toEqual([])
  })
})
