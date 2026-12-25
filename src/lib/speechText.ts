import { TTS_OVERRIDES } from '../data/tts'
import type { Fact, Lang, LocalText, QuizQuestion } from '../types'

export type TtsProvider = 'deepgram' | 'edge'

export interface TtsVoice {
  name: string
  model: string
}

/**
 * Voices used for the bundled neural audio.
 *
 * Deepgram (default): Hannah for English, Sumaiya for Bengali.
 * Edge (optional): Neerja for English, Tanishaa for Bengali.
 */
export const TTS_VOICES: Record<TtsProvider, Record<Lang, TtsVoice>> = {
  deepgram: {
    en: { name: 'Hannah', model: 'flux-hannah-en' },
    bn: { name: 'Sumaiya', model: 'flux-sumaiya-bn' },
  },
  edge: {
    en: { name: 'Neerja', model: 'en-IN-NeerjaNeural' },
    bn: { name: 'Tanishaa', model: 'bn-IN-TanishaaNeural' },
  },
}

export const DEFAULT_TTS_PROVIDER: TtsProvider = 'deepgram'

export const SPEECH_VOICES: Record<Lang, string> = {
  en: TTS_VOICES[DEFAULT_TTS_PROVIDER].en.model,
  bn: TTS_VOICES[DEFAULT_TTS_PROVIDER].bn.model,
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
    en: 'Welcome to Reel Recall. This is the neural voice.',
    bn: 'রিল রিকলে স্বাগতম। এটি নিউরাল ভয়েস।',
  },
}

/** Remove symbols that speech engines read badly. */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/★/g, '')
    .replace(/·/g, ', ')
    .replace(/→/g, ' to ')
    .replace(/(\d)\s*[–—]\s*(\d)/g, '$1 to $2')
    .replace(/[–—]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
}

const FORMULA_REPLACEMENTS: [RegExp, string][] = [
  [/Na₂CO₃\s*,?\s*10\s*H₂O/g, 'sodium carbonate decahydrate'],
  [/CaSO₄\s*,?\s*½\s*H₂O/g, 'calcium sulphate hemihydrate'],
  [/NaHCO₃/g, 'sodium bicarbonate'],
  [/CaOCl₂/g, 'calcium oxychloride'],
  [/N₂O/g, 'nitrous oxide'],
  [/CO₂/g, 'carbon dioxide'],
]

const DATES_EN: [RegExp, string][] = [
  [/\bNov\.?\s*['’]24\b/g, 'November 2024'],
  [/\bOct\.?\s*['’]26\b/g, 'October 2026'],
  [/\bJul\.?\s*['’]26\b/g, 'July 2026'],
  [/\bSept\.?\s+2026\b/g, 'September 2026'],
  [/\bJan\.?\s+2025\b/g, 'January 2025'],
]

const DATES_BN: [RegExp, string][] = [
  [/\bNov\.?\s*['’]24\b/g, 'নভেম্বর ২০২৪'],
  [/\bOct\.?\s*['’]26\b/g, 'অক্টোবর ২০২৬'],
  [/\bJul\.?\s*['’]26\b/g, 'জুলাই ২০২৬'],
  [/\bSept\.?\s+2026\b/g, 'সেপ্টেম্বর ২০২৬'],
  [/\bJan\.?\s+2025\b/g, 'জানুয়ারি ২০২৫'],
]

const REPLACEMENTS_EN: [RegExp, string][] = [
  [/\bJan\b/g, 'January'],
  [/\bFeb\b/g, 'February'],
  [/\bMar\b/g, 'March'],
  [/\bApr\b/g, 'April'],
  [/\bJun\b/g, 'June'],
  [/\bJul\b/g, 'July'],
  [/\bAug\b/g, 'August'],
  [/\bSep\b/g, 'September'],
  [/\bSept\b/g, 'September'],
  [/\bOct\b/g, 'October'],
  [/\bNov\b/g, 'November'],
  [/\bDec\b/g, 'December'],
  [/\bPM-JAY\b/g, 'P M JAY'],
  [/\bJ&K\b/g, 'Jammu and Kashmir'],
  [/\bDPSP\b/g, 'Directive Principles of State Policy'],
  [/\bMisc\b/g, 'Miscellaneous'],
  [/\bPYQ\b/g, 'previous year question'],
  [/\bCJI\b/g, 'Chief Justice of India'],
  [/\bCEC\b/g, 'Chief Election Commissioner'],
  [/\bRBI\b/g, 'Reserve Bank of India'],
  [/\bWB\b/g, 'West Bengal'],
  [/\bCM\b/g, 'Chief Minister'],
  [/\bVP\b/g, 'Vice President'],
  [/\bGG\b/g, 'Governor-General'],
  [/\bHC\b/g, 'High Court'],
  [/\bRS\b/g, 'Rajya Sabha'],
  [/\bNPs\b/g, 'National Parks'],
  [/\bNP\b/g, 'National Park'],
  [/\bMP\b/g, 'Madhya Pradesh'],
  [/\bMH\b/g, 'Maharashtra'],
  [/\bTN\b/g, 'Tamil Nadu'],
  [/\bAP\b/g, 'Andhra Pradesh'],
  [/\bUP\b/g, 'Uttar Pradesh'],
  [/\bNY\b/g, 'New York'],
  [/\bSL\b/g, 'Sri Lanka'],
  [/\bUSA\b/g, 'U S A'],
  [/\bWC\b/g, 'World Cup'],
  [/\bET\b/g, 'extra time'],
  [/\bCDM\b/g, 'Civil Disobedience Movement'],
  [/\bICC\b/g, 'I C C'],
  [/\bODI\b/g, 'O D I'],
  [/\bT20\b/g, 'T twenty'],
  [/\bG20\b/g, 'G twenty'],
  [/\bCOP31\b/g, 'COP thirty-one'],
  [/\bIPL\b/g, 'I P L'],
  [/\bWHO\b/g, 'W H O'],
  [/\bILO\b/g, 'I L O'],
  [/\bWTO\b/g, 'W T O'],
  [/\bWMO\b/g, 'W M O'],
  [/\bITU\b/g, 'I T U'],
  [/\bFAO\b/g, 'F A O'],
  [/\bWFP\b/g, 'W F P'],
  [/\bOECD\b/g, 'O E C D'],
  [/\bIAEA\b/g, 'I A E A'],
  [/\bOPEC\b/g, 'O P E C'],
  [/\bUNIDO\b/g, 'U N I D O'],
  [/\bUNDP\b/g, 'U N D P'],
  [/\bIMF\b/g, 'I M F'],
  [/\bICJ\b/g, 'I C J'],
  [/\bUNEP\b/g, 'U N E P'],
  [/\bIUCN\b/g, 'I U C N'],
  [/\bWWF\b/g, 'W W F'],
  [/\bUN\b/g, 'U N'],
  [/\bPSLV\b/g, 'P S L V'],
  [/\bGSLV\b/g, 'G S L V'],
  [/\bNVS-02\b/g, 'N V S zero two'],
  [/\bAxiom-4\b/g, 'Axiom four'],
  [/\bSpaDeX\b/g, 'Space Dex'],
  [/\bL1\b/g, 'L one'],
  [/\bSecy\b\.?/g, 'Secretary'],
  [/\bDept\b\.?/g, 'Department'],
  [/\bnat\b\.?/g, 'nationalised'],
  [/\byrs\b\.?/g, 'years'],
  [/\bvs\b\.?/g, 'versus'],
  [/\bIntl\b/g, 'International'],
  [/\bAmend\b/g, 'Amendment'],
  [/\bFreq\b/g, 'Frequency'],
  [/\bArt\b/g, 'Article'],
  [/\bPart IVA\b/g, 'Part four A'],
  [/\bPart IV\b/g, 'Part four'],
  [/\bPart III\b/g, 'Part three'],
]

const REPLACEMENTS_BN: [RegExp, string][] = [
  [/\bPM-JAY\b/g, 'পি এম জয়'],
  [/\bJ&K\b/g, 'জম্মু ও কাশ্মীর'],
  [/\bDPSP\b/g, 'রাষ্ট্রীয় নীতির নির্দেশমূলক নীতি'],
  [/\bMisc\b/g, 'মিসলেনিয়াস'],
  [/\bPYQ\b/g, 'আগের বছরের প্রশ্ন'],
  [/\bCJI\b/g, 'প্রধান বিচারপতি'],
  [/\bCEC\b/g, 'মুখ্য নির্বাচন কমিশনার'],
  [/\bRBI\b/g, 'ভারতীয় রিজার্ভ ব্যাংক'],
  [/\bISRO\b/g, 'ইসরো'],
  [/\bNASA\b/g, 'নাসা'],
  [/\bWB\b/g, 'পশ্চিমবঙ্গ'],
  [/\bCM\b/g, 'মুখ্যমন্ত্রী'],
  [/\bVP\b/g, 'উপরাষ্ট্রপতি'],
  [/\bGG\b/g, 'গভর্নর জেনারেল'],
  [/\bHC\b/g, 'হাইকোর্ট'],
  [/\bNP\b/g, 'জাতীয় উদ্যান'],
  [/\bMP\b/g, 'মধ্যপ্রদেশ'],
  [/\bMH\b/g, 'মহারাষ্ট্র'],
  [/\bSL\b/g, 'শ্রীলঙ্কা'],
  [/\bWC\b/g, 'বিশ্বকাপ'],
  [/\bT20\b/g, 'টি টোয়েন্টি'],
  [/\bODI\b/g, 'ওডিআই'],
  [/\bICC\b/g, 'আই সি সি'],
  [/\bIPL\b/g, 'আই পি এল'],
  [/\bWHO\b/g, 'ডব্লিউ এইচ ও'],
  [/\bILO\b/g, 'আই এল ও'],
  [/\bWTO\b/g, 'ডব্লিউ টি ও'],
  [/\bWMO\b/g, 'ডব্লিউ এম ও'],
  [/\bUNESCO\b/g, 'ইউনেস্কো'],
  [/\bFAO\b/g, 'এফ এ ও'],
  [/\bWFP\b/g, 'ডব্লিউ এফ পি'],
  [/\bOECD\b/g, 'ও ই সি ডি'],
  [/\bIAEA\b/g, 'আই এ ই এ'],
  [/\bOPEC\b/g, 'ওপেক'],
  [/\bUNIDO\b/g, 'ইউ এন আই ডি ও'],
  [/\bUN\b/g, 'ইউ এন'],
  [/\bUNICEF\b/g, 'ইউনিসেফ'],
  [/\bUNDP\b/g, 'ইউ এন ডি পি'],
  [/\bIMF\b/g, 'আই এম এফ'],
  [/\bICJ\b/g, 'আই সি জে'],
  [/\bUNEP\b/g, 'ইউ এন ই পি'],
  [/\bIUCN\b/g, 'আই ইউ সি এন'],
  [/\bWWF\b/g, 'ডব্লিউ ডব্লিউ এফ'],
  [/\bSAARC\b/g, 'সার্ক'],
  [/\bASEAN\b/g, 'আসিয়ান'],
  [/\bPSLV\b/g, 'পি এস এল ভি'],
  [/\bGSLV\b/g, 'জি এস এল ভি'],
  [/\bSpaDeX\b/g, 'স্পেসডেক্স'],
  [/\bNISAR\b/g, 'নিসার'],
  [/\bNVS-02\b/g, 'এন ভি এস শূন্য দুই'],
  [/\bAxiom-4\b/g, 'অ্যাক্সিওম চার'],
  [/\bL1\b/g, 'এল ওয়ান'],
  [/\bUSA\b/g, 'যুক্তরাষ্ট্র'],
  [/\bPart IVA\b/g, 'অংশ চার এ'],
  [/\bPart IV\b/g, 'অংশ চার'],
  [/\bPart III\b/g, 'অংশ তিন'],
  [/\bArt\b/g, 'ধারা'],
  [/\byrs\b\.?/g, 'বছর'],
  [/\bvs\b\.?/g, 'বনাম'],
  [/\bAmend\b/g, 'সংশোধনী'],
]

/**
 * Turns display text into a cleaner spoken script: expands abbreviations,
 * dates and units, removes brackets/quotes, and reads symbols as words.
 * Specific lines that still sound awkward are overridden in data/tts.ts.
 */
export function naturalizeForSpeech(text: string, lang: Lang): string {
  let value = text
    .replace(/★/g, '')
    .replace(/·/g, ', ')
    .replace(/→/g, ' to ')
    .replace(/(\d)\s*[–—]\s*(\d)/g, '$1 to $2')
    .replace(/[–—]/g, ', ')

  for (const [pattern, replacement] of FORMULA_REPLACEMENTS) {
    value = value.replace(pattern, replacement)
  }

  value = value
    .replace(/₹\s*3,000\s*\/\s*month/gi, 'three thousand rupees per month')
    .replace(/₹\s*৩,০০০\s*\/\s*মাস/g, 'তিন হাজার টাকা প্রতি মাসে')
    .replace(/\/\s*km²/gi, ' per square kilometre')
    .replace(/\/\s*কিমি²/g, ' প্রতি বর্গকিলোমিটার')
    .replace(/km²/gi, ' square kilometres')
    .replace(/কিমি²/g, ' বর্গকিলোমিটার')

  const dates = lang === 'bn' ? DATES_BN : DATES_EN
  for (const [pattern, replacement] of dates) {
    value = value.replace(pattern, replacement)
  }

  const replacements = lang === 'bn' ? REPLACEMENTS_BN : REPLACEMENTS_EN
  for (const [pattern, replacement] of replacements) {
    value = value.replace(pattern, replacement)
  }

  if (lang === 'bn') {
    value = value.replace(
      /([0-9০-৯]+)\s+to\s+([0-9০-৯]+)/g,
      '$1 থেকে $2',
    )
  }

  value = value
    .replace(/\bDBT\b/g, lang === 'bn' ? 'সরাসরি সুবিধা হস্তান্তর' : 'direct benefit transfer')
    .replace(/\s*\(\s*((?:19|20)\d{2}|[১২][০-৯]{3})\s*\)/g, ' $1')
    .replace(/\s*\(/g, ', ')
    .replace(/\)/g, '')
    .replace(/["“”]/g, '')
    .replace(/\*/g, ' ')
    .replace(/#\s*(\d+)/g, (_match, number: string) =>
      lang === 'bn' ? ` নম্বর ${number} ` : ` number ${number} `,
    )
    .replace(/~/g, lang === 'bn' ? 'প্রায় ' : 'about ')
    .replace(/½/g, lang === 'bn' ? 'অর্ধেক ' : 'half ')
    .replace(/&/g, lang === 'bn' ? ' ও ' : ' and ')
    .replace(/\+/g, lang === 'bn' ? ' প্লাস ' : ' plus ')
    .replace(/\//g, lang === 'bn' ? ' ও ' : ' and ')
    .replace(/=/g, lang === 'bn' ? ' মানে ' : ' equals ')
    .replace(/\s*:\s*/g, ': ')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*,+/g, ',')
    .replace(/,\s*\./g, '.')
    .replace(/\.\s*\./g, '.')
    .replace(/^\s*[,.;]\s*/, '')
    .replace(/\s+([.!?।])/g, '$1')
    .trim()

  return value
}

/**
 * The one entry point used by both the audio generator and the runtime
 * fallback: prefer the explicit TTS script, otherwise naturalise the display
 * text.
 */
export function ttsTextForClip(
  clipKey: string,
  lang: Lang,
  fallbackText: string,
): string {
  const override = TTS_OVERRIDES[clipKey]?.[lang]
  if (override) return override.replace(/\s+/g, ' ').trim()
  return naturalizeForSpeech(fallbackText, lang)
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
