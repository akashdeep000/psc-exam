import { existsSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { FACTS, QUIZ } from '../src/data/gk'
import {
  UI_SPEECH,
  SPEECH_VOICES,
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
  it('uses one English and one Bengali neural voice', () => {
    expect(SPEECH_VOICES.en).toBe('en-IN-NeerjaNeural')
    expect(SPEECH_VOICES.bn).toBe('bn-IN-TanishaaNeural')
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
