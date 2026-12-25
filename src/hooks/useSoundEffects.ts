import { useCallback, useLayoutEffect, useRef } from 'react'

type Tone = { freq: number; at: number; dur: number; type?: OscillatorType }

/**
 * Tiny synthesised chimes (no audio files). The AudioContext is created lazily
 * after a user gesture so mobile browsers do not block it.
 */
export function useSoundEffects(enabled: boolean) {
  const enabledRef = useRef(enabled)
  useLayoutEffect(() => {
    enabledRef.current = enabled
  }, [enabled])
  const ctxRef = useRef<AudioContext | null>(null)

  const play = useCallback((tones: Tone[]) => {
    if (!enabledRef.current || typeof window === 'undefined') return
    try {
      const AudioCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtor) return
      if (!ctxRef.current) ctxRef.current = new AudioCtor()
      const ctx = ctxRef.current
      if (ctx.state === 'suspended') void ctx.resume()
      const now = ctx.currentTime
      for (const tone of tones) {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = tone.type ?? 'sine'
        osc.frequency.setValueAtTime(tone.freq, now + tone.at)
        gain.gain.setValueAtTime(0.0001, now + tone.at)
        gain.gain.exponentialRampToValueAtTime(0.08, now + tone.at + 0.015)
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + tone.at + tone.dur,
        )
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + tone.at)
        osc.stop(now + tone.at + tone.dur + 0.02)
      }
    } catch {
      // Sound effects are optional; ignore autoplay / AudioContext errors.
    }
  }, [])

  const playReveal = useCallback(
    () => play([{ freq: 520, at: 0, dur: 0.12, type: 'sine' }]),
    [play],
  )

  const playCorrect = useCallback(
    () =>
      play([
        { freq: 660, at: 0, dur: 0.12, type: 'sine' },
        { freq: 880, at: 0.1, dur: 0.18, type: 'sine' },
      ]),
    [play],
  )

  const playWrong = useCallback(
    () =>
      play([
        { freq: 240, at: 0, dur: 0.16, type: 'triangle' },
        { freq: 190, at: 0.14, dur: 0.2, type: 'triangle' },
      ]),
    [play],
  )

  const playComplete = useCallback(
    () =>
      play([
        { freq: 523, at: 0, dur: 0.12, type: 'sine' },
        { freq: 659, at: 0.1, dur: 0.12, type: 'sine' },
        { freq: 784, at: 0.2, dur: 0.24, type: 'sine' },
      ]),
    [play],
  )

  return { playReveal, playCorrect, playWrong, playComplete }
}
