import type { Fact, Lang, LocalText, QuizQuestion } from '../types'

/**
 * Microsoft Edge TTS voices used for the bundled neural audio.
 * English: Neerja (India) · Bengali: Tanishaa (India).
 */
export const SPEECH_VOICES: Record<Lang, string> = {
  en: 'en-IN-NeerjaNeural',
  bn: 'bn-IN-TanishaaNeural',
}

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const

export type UiSpeechKey =
  | 'correct'
  | 'not_quite'
  | 'missed_returns'
  | 'added_weak'
  | 'sample'

export const UI_SPEECH: Record<UiSpeechKey, LocalText> = {
  correct: { en: 'Correct!', bn: 'সঠিক!' },
  not_quite: { en: 'Not quite.', bn: 'একটু ভুল।' },
  missed_returns: {
    en: 'Missed. This comes back two reels later.',
    bn: 'ভুল হয়েছে। এটি দুই রিল পরে আবার আসবে।',
  },
  added_weak: {
    en: 'Added to Weak Drill for another pass.',
    bn: 'আরও একবারের জন্য দুর্বল প্রশ্নের ড্রিলে যোগ করা হলো।',
  },
  sample: {
    en: 'Welcome to Reel Recall. This is the Edge neural voice.',
    bn: 'রিল রিকলে স্বাগতম। এটি এজ নিউরাল ভয়েস।',
  },
}

/** Remove symbols that speech engines read badly. */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/★/g, '')
    .replace(/·/g, ', ')
    .replace(/→/g, ', ')
    .replace(/[–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function withFullStop(text: string): string {
  const clean = cleanForSpeech(text)
  if (!clean) return ''
  return /[.!?।]$/.test(clean) ? clean : `${clean}.`
}

export function factQuestionText(fact: Fact, lang: Lang): string {
  return withFullStop(fact.q[lang])
}

export function factAnswerText(fact: Fact, lang: Lang): string {
  return `${withFullStop(fact.a[lang])} ${withFullStop(fact.hook[lang])}`.trim()
}

export function quizPromptText(question: QuizQuestion, lang: Lang): string {
  const optionWord = lang === 'bn' ? 'অপশন' : 'Option'
  const options = question.opts
    .map(
      (option, index) =>
        `${optionWord} ${OPTION_LETTERS[index]}: ${withFullStop(option[lang])}`,
    )
    .join(' ')
  return `${withFullStop(question.q[lang])} ${options}`
}

export function quizExplanationText(
  question: QuizQuestion,
  lang: Lang,
): string {
  return withFullStop(question.exp[lang])
}

/* ---------- deterministic clip keys (shared with the generator + tests) ---------- */

export function factQuestionKey(factId: string): string {
  return `facts/${factId}.q`
}

export function factAnswerKey(factId: string): string {
  return `facts/${factId}.a`
}

export function quizPromptKey(questionId: string): string {
  return `quiz/${questionId}.q`
}

export function quizExplanationKey(questionId: string): string {
  return `quiz/${questionId}.e`
}

export function uiSpeechKey(key: UiSpeechKey): string {
  return `ui/${key}`
}
