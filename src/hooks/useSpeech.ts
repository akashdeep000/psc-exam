import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { audioUrl } from '../lib/audio'
import { cleanForSpeech, ttsTextForClip } from '../lib/speechText'
import type { Lang } from '../types'

export interface SpeechOptions {
  enabled: boolean
  lang: Lang
  rate: number
}

const LANGUAGE_TAGS: Record<Lang, string> = {
  en: 'en-IN',
  bn: 'bn-IN',
}

function voicesForLang(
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
  return Math.min(60_000, Math.max(4_000, seconds * 1000 + 4_000))
}

/**
 * Bundled neural TTS playback with a browser Web Speech fallback.
 *
 * Every call receives the text plus an optional clip key. If the bundled
 * TTS MP3 exists, it is played first. If the file is missing/blocked (for
 * example an uncached clip while offline), the browser's own speech synthesis
 * reads the same separate TTS script. If neither is available, the caller's
 * timed caption flow still advances.
 */
export function useSpeech(options: SpeechOptions) {
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])

  const optionsRef = useRef(options)
  useLayoutEffect(() => {
    optionsRef.current = options
  }, [options])
  const voicesRef = useRef(voices)
  useLayoutEffect(() => {
    voicesRef.current = voices
  }, [voices])

  const activeCancelRef = useRef<(() => void) | null>(null)
  const activeAudioRef = useRef<HTMLAudioElement | null>(null)
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    if (!supported) return
    const load = () => setVoices(window.speechSynthesis.getVoices())
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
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
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause()
      } catch {
        // ignore
      }
      activeAudioRef.current = null
    }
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
    (
      text: string,
      language?: Lang,
      onEnd?: () => void,
      clipKey?: string,
    ): boolean => {
      const current = optionsRef.current
      if (!current.enabled) return false

      const lang = language ?? current.lang
      // The spoken script is separate from the on-screen text.
      const spokenText = clipKey
        ? ttsTextForClip(clipKey, lang, text)
        : cleanForSpeech(text)
      stop()

      let finished = false
      let watchdog = 0
      let audio: HTMLAudioElement | null = null
      let utterance: SpeechSynthesisUtterance | null = null

      const finish = () => {
        if (finished) return
        finished = true
        window.clearTimeout(watchdog)
        if (activeCancelRef.current === cancel) activeCancelRef.current = null
        if (audio && activeAudioRef.current === audio) activeAudioRef.current = null
        if (utterance && activeUtteranceRef.current === utterance) {
          activeUtteranceRef.current = null
        }
        onEnd?.()
      }

      const cancel = () => {
        finished = true
        window.clearTimeout(watchdog)
        if (audio) {
          try {
            audio.pause()
          } catch {
            // ignore
          }
        }
        if (supported) {
          try {
            window.speechSynthesis.cancel()
          } catch {
            // ignore
          }
        }
      }

      activeCancelRef.current = cancel

      const startBrowserTts = (): boolean => {
        if (!supported) return false
        if (!spokenText) return false

        utterance = new SpeechSynthesisUtterance(spokenText)
        utterance.lang = LANGUAGE_TAGS[lang]
        utterance.rate = current.rate
        utterance.pitch = 1
        utterance.volume = 1

        const available = voicesForLang(voicesRef.current, lang)
        if (available[0]) {
          utterance.voice = available[0]
          utterance.lang = available[0].lang
        }

        utterance.onend = finish
        utterance.onerror = finish
        activeUtteranceRef.current = utterance
        watchdog = window.setTimeout(
          finish,
          estimateDurationMs(spokenText, current.rate),
        )

        try {
          window.speechSynthesis.resume()
          window.speechSynthesis.speak(utterance)
        } catch {
          finish()
          return false
        }
        return true
      }

      if (clipKey) {
        try {
          audio = new Audio(audioUrl(clipKey, lang))
          audio.preload = 'auto'
          audio.defaultPlaybackRate = current.rate
          audio.playbackRate = current.rate
          if ('preservesPitch' in audio) audio.preservesPitch = true
          activeAudioRef.current = audio

          let fellBack = false
          const fallbackToBrowser = () => {
            if (finished || fellBack) return
            fellBack = true
            window.clearTimeout(watchdog)
            if (activeAudioRef.current === audio) activeAudioRef.current = null
            audio = null
            if (!startBrowserTts()) finish()
          }

          audio.addEventListener('ended', finish, { once: true })
          audio.addEventListener('error', fallbackToBrowser, { once: true })
          watchdog = window.setTimeout(
            finish,
            estimateDurationMs(spokenText, current.rate) + 3500,
          )

          const playPromise = audio.play()
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(fallbackToBrowser)
          }
          return true
        } catch {
          audio = null
        }
      }

      return startBrowserTts()
    },
    [stop, supported],
  )

  useEffect(() => stop, [stop])

  return { speak, stop, supported, voices }
}
