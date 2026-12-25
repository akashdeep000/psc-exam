import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { Lang } from '../types'

export interface SpeechOptions {
  enabled: boolean
  lang: Lang
  voiceURI: string
  rate: number
}

const LANGUAGE_TAGS: Record<Lang, string> = {
  en: 'en-IN',
  bn: 'bn-IN',
}

export function cleanForSpeech(text: string): string {
  return text
    .replace(/★/g, '')
    .replace(/·/g, ', ')
    .replace(/→/g, ', ')
    .replace(/[–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function voicesForLang(
  voices: SpeechSynthesisVoice[],
  lang: Lang,
): SpeechSynthesisVoice[] {
  const prefix = lang === 'bn' ? 'bn' : 'en'
  const matching = voices.filter((voice) =>
    voice.lang.toLowerCase().startsWith(prefix),
  )
  const unique = new Map<string, SpeechSynthesisVoice>()
  for (const voice of matching) {
    const key = voice.voiceURI || `${voice.name}:${voice.lang}`
    if (!unique.has(key)) unique.set(key, voice)
  }
  return [...unique.values()].sort((a, b) => {
    const aLocal = a.localService ? 0 : 1
    const bLocal = b.localService ? 0 : 1
    if (aLocal !== bLocal) return aLocal - bLocal
    return a.name.localeCompare(b.name)
  })
}

function estimateDurationMs(text: string, rate: number): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const seconds = words / (2.3 * Math.max(0.5, rate))
  return Math.min(45_000, Math.max(4_000, seconds * 1000 + 4_000))
}

/**
 * Browser-only TTS using the Web Speech API. No audio files, no API key.
 * Every call returns false when speech cannot play, so the caller can fall
 * back to timed caption-only playback.
 */
export function useSpeech(options: SpeechOptions) {
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])

  const optionsRef = useRef(options)
  const voicesRef = useRef(voices)
  useLayoutEffect(() => {
    optionsRef.current = options
  }, [options])
  useLayoutEffect(() => {
    voicesRef.current = voices
  }, [voices])
  const activeCancelRef = useRef<(() => void) | null>(null)
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    if (!supported) return
    const load = () => setVoices(window.speechSynthesis.getVoices())
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    // Safari sometimes needs a small delay before voices are listed.
    const timer = window.setTimeout(load, 350)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load)
      window.clearTimeout(timer)
    }
  }, [supported])

  const stop = useCallback(() => {
    const cancel = activeCancelRef.current
    activeCancelRef.current = null
    if (cancel) cancel()
    activeUtteranceRef.current = null
    if (supported) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // Some browsers throw if speechSynthesis is not ready yet.
      }
    }
  }, [supported])

  const speak = useCallback(
    (text: string, language?: Lang, onEnd?: () => void): boolean => {
      const current = optionsRef.current
      if (!supported || !current.enabled) return false
      const clean = cleanForSpeech(text)
      if (!clean) return false

      stop()

      const lang = language ?? current.lang
      const utterance = new SpeechSynthesisUtterance(clean)
      utterance.lang = LANGUAGE_TAGS[lang]
      utterance.rate = current.rate
      utterance.pitch = 1
      utterance.volume = 1

      const available = voicesForLang(voicesRef.current, lang)
      const chosen =
        available.find((voice) => voice.voiceURI === current.voiceURI) ??
        available[0]
      if (chosen) {
        utterance.voice = chosen
        utterance.lang = chosen.lang
      }

      let finished = false
      let watchdog = 0

      const finish = () => {
        if (finished) return
        finished = true
        window.clearTimeout(watchdog)
        if (activeCancelRef.current === cancel) activeCancelRef.current = null
        if (activeUtteranceRef.current === utterance) {
          activeUtteranceRef.current = null
        }
        onEnd?.()
      }

      const cancel = () => {
        finished = true
        window.clearTimeout(watchdog)
      }

      activeCancelRef.current = cancel
      activeUtteranceRef.current = utterance
      utterance.onend = finish
      utterance.onerror = finish
      watchdog = window.setTimeout(
        finish,
        estimateDurationMs(clean, current.rate),
      )

      try {
        window.speechSynthesis.resume()
        window.speechSynthesis.speak(utterance)
      } catch {
        finish()
        return false
      }
      return true
    },
    [stop, supported],
  )

  useEffect(() => stop, [stop])

  const hasVoiceFor = useCallback(
    (lang: Lang) => voicesForLang(voices, lang).length > 0,
    [voices],
  )

  const voiceOptions = useMemo(
    () => voicesForLang(voices, options.lang),
    [voices, options.lang],
  )

  return { speak, stop, supported, voices, voiceOptions, hasVoiceFor }
}
