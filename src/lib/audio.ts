import type { Lang } from '../types'

/**
 * Bundled neural TTS clips live in public/audio and are served under Vite's
 * base path (e.g. /psc-exam/audio/... on GitHub Pages).
 */
export function audioUrl(clipKey: string, lang: Lang): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base}audio/${clipKey}.${lang}.mp3`
}
