import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { FACTS, QUIZ } from '../src/data/gk'
import {
  DEFAULT_TTS_PROVIDER,
  TTS_VOICES,
  UI_SPEECH,
  factAnswerKey,
  factQuestionKey,
  quizExplanationKey,
  quizPromptKey,
  uiSpeechKey,
} from '../src/lib/speechText'

const audioRoot = path.resolve(process.cwd(), 'public', 'audio')
const langs = ['en', 'bn'] as const
const MIN_BYTES = 1000

function assertClip(key: string, lang: (typeof langs)[number]) {
  const file = path.join(audioRoot, `${key}.${lang}.mp3`)
  expect(existsSync(file), `missing ${file}`).toBe(true)
  expect(statSync(file).size, `tiny ${file}`).toBeGreaterThanOrEqual(MIN_BYTES)
}

describe('bundled Edge TTS audio', () => {
  it('uses Deepgram English and Bengali voices by default', () => {
    expect(DEFAULT_TTS_PROVIDER).toBe('deepgram')
    expect(TTS_VOICES.deepgram.en.model).toBe('flux-hannah-en')
    expect(TTS_VOICES.deepgram.bn.model).toBe('flux-sumaiya-bn')
    expect(TTS_VOICES.edge.en.model).toBe('en-IN-NeerjaNeural')
    expect(TTS_VOICES.edge.bn.model).toBe('bn-IN-TanishaaNeural')
  })

  it('records the synthesized voices in public/audio/manifest.json', () => {
    const manifest = JSON.parse(
      readFileSync(path.join(audioRoot, 'manifest.json'), 'utf8'),
    ) as {
      provider: string
      voices: { en: { model: string }; bn: { model: string } }
      totalClips: number
    }
    expect(manifest.provider).toBe('deepgram')
    expect(manifest.voices.en.model).toBe('flux-hannah-en')
    expect(manifest.voices.bn.model).toBe('flux-sumaiya-bn')
    expect(manifest.totalClips).toBe(710)
  })

  it('has question + answer audio for every fact in both languages', () => {
    for (const fact of FACTS) {
      for (const lang of langs) {
        assertClip(factQuestionKey(fact.id), lang)
        assertClip(factAnswerKey(fact.id), lang)
      }
    }
  })

  it('has prompt + explanation audio for every quiz question in both languages', () => {
    for (const question of QUIZ) {
      for (const lang of langs) {
        assertClip(quizPromptKey(question.id), lang)
        assertClip(quizExplanationKey(question.id), lang)
      }
    }
  })

  it('has every UI phrase in both languages', () => {
    for (const key of Object.keys(UI_SPEECH)) {
      for (const lang of langs) {
        assertClip(uiSpeechKey(key as keyof typeof UI_SPEECH), lang)
      }
    }
  })
})
