import { describe, expect, it } from 'vitest'
import { FACT_BY_ID, FACTS, QUIZ } from '../data/gk'
import {
  UI_SPEECH,
  factAnswerKey,
  factAnswerText,
  factQuestionKey,
  factQuestionText,
  naturalizeForSpeech,
  quizExplanationKey,
  quizExplanationText,
  quizPromptKey,
  quizPromptText,
  ttsTextForClip,
  uiSpeechKey,
} from './speechText'

const LANGS = ['en', 'bn'] as const

describe('separate TTS script', () => {
  it('keeps the on-screen text unchanged while speaking a clean version', () => {
    const fact = FACT_BY_ID.wb26_gov
    expect(fact.q.en).toBe('WB Governor (2026)')
    expect(
      ttsTextForClip('facts/wb26_gov.q', 'en', factQuestionText(fact, 'en')),
    ).toBe('West Bengal Governor 2026.')
    expect(
      ttsTextForClip('facts/wb26_gov.q', 'bn', factQuestionText(fact, 'bn')),
    ).toBe('পশ্চিমবঙ্গের রাজ্যপাল ২০২৬.')
  })

  it('expands abbreviations and symbols on its own', () => {
    const fact = FACT_BY_ID.in_cji
    expect(
      ttsTextForClip(
        factAnswerKey(fact.id),
        'en',
        factAnswerText(fact, 'en'),
      ),
    ).toContain('Chief Justice of India')
    expect(naturalizeForSpeech('Part III · Art 12–35 · USA', 'en')).toBe(
      'Part three, Article 12 to 35, U S A',
    )
    expect(naturalizeForSpeech('LIC (2026) · J&K', 'en')).toBe(
      'LIC 2026, Jammu and Kashmir',
    )
  })

  it('uses the curated override for formulas', () => {
    const fact = FACT_BY_ID.sc_chm
    expect(fact.a.en).toContain('NaHCO₃')
    const spoken = ttsTextForClip(
      factAnswerKey(fact.id),
      'en',
      factAnswerText(fact, 'en'),
    )
    expect(spoken).toContain('sodium bicarbonate')
    expect(spoken).toContain('calcium sulphate hemihydrate')
    expect(spoken).not.toMatch(/[₀₁₂₃₄₅₆₇₈₉]/)
  })

  it('uses natural names for the HQ memory hooks', () => {
    const fact = FACT_BY_ID.hq_rom
    expect(fact.hook.en).toContain('Food = Rome')
    const spoken = ttsTextForClip(
      factAnswerKey(fact.id),
      'en',
      factAnswerText(fact, 'en'),
    )
    expect(spoken).toContain('Food equals Rome')
    expect(spoken).toContain('F A O and W F P')
  })

  it('has clean non-empty speech text for all 710 clips', () => {
    const texts: { key: string; lang: 'en' | 'bn'; text: string }[] = []
    for (const fact of FACTS) {
      for (const lang of LANGS) {
        texts.push({
          key: factQuestionKey(fact.id),
          lang,
          text: ttsTextForClip(
            factQuestionKey(fact.id),
            lang,
            factQuestionText(fact, lang),
          ),
        })
        texts.push({
          key: factAnswerKey(fact.id),
          lang,
          text: ttsTextForClip(
            factAnswerKey(fact.id),
            lang,
            factAnswerText(fact, lang),
          ),
        })
      }
    }
    for (const question of QUIZ) {
      for (const lang of LANGS) {
        texts.push({
          key: quizPromptKey(question.id),
          lang,
          text: ttsTextForClip(
            quizPromptKey(question.id),
            lang,
            quizPromptText(question, lang),
          ),
        })
        texts.push({
          key: quizExplanationKey(question.id),
          lang,
          text: ttsTextForClip(
            quizExplanationKey(question.id),
            lang,
            quizExplanationText(question, lang),
          ),
        })
      }
    }
    for (const [key, value] of Object.entries(UI_SPEECH)) {
      for (const lang of LANGS) {
        texts.push({
          key: uiSpeechKey(key as keyof typeof UI_SPEECH),
          lang,
          text: ttsTextForClip(
            uiSpeechKey(key as keyof typeof UI_SPEECH),
            lang,
            value[lang],
          ),
        })
      }
    }

    expect(texts).toHaveLength(710)
    for (const { key, lang, text } of texts) {
      expect(text.trim().length, `${key}.${lang}`).toBeGreaterThan(0)
      expect(text, `${key}.${lang} leftover symbol`).not.toMatch(
        /[₹★→·–—*₀₁₂₃₄₅₆₇₈₉]/,
      )
      expect(text, `${key}.${lang} raw formula`).not.toMatch(
        /NaHCO|CaOCl|CaSO|Na₂CO|N₂O|CO₂/,
      )
    }
  })
})
