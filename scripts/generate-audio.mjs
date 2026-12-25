#!/usr/bin/env node
/**
 * Generates the bundled Edge Neural TTS clips in public/audio.
 *
 * Edge TTS is synthesized at build time and committed as MP3 files so the
 * static app can play the same neural voices in Chrome, Safari, Firefox and
 * Edge (the edge-tts-universal browser build only works inside Edge itself).
 *
 * Requirements:
 *   pip install edge-tts
 *   EDGE_TTS_BIN=/path/to/edge-tts pnpm generate:audio
 *
 * Options:
 *   --force            regenerate files that already exist
 *   --concurrency=3   parallel synthesis requests
 */
import { spawn } from 'node:child_process'
import { mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const force = args.includes('--force')
const concurrencyArg = args.find((arg) => arg.startsWith('--concurrency='))
const concurrency = Math.max(
  1,
  Number(concurrencyArg?.split('=')[1] ?? 3) || 3,
)
const edgeBin = process.env.EDGE_TTS_BIN || 'edge-tts'
const MIN_BYTES = 1000
const LANGS = ['en', 'bn']

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function loadClipManifest() {
  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true },
    appType: 'custom',
  })

  try {
    const gk = await server.ssrLoadModule('/src/data/gk.ts')
    const speech = await server.ssrLoadModule('/src/lib/speechText.ts')
    const clips = []
    const seen = new Set()

    const add = (key, lang, text) => {
      if (!text || !text.trim()) return
      const relative = `audio/${key}.${lang}.mp3`
      if (seen.has(relative)) return
      seen.add(relative)
      clips.push({
        key,
        lang,
        text,
        relative,
        file: path.join(root, 'public', relative),
        voice: speech.SPEECH_VOICES[lang],
      })
    }

    for (const fact of gk.FACTS) {
      for (const lang of LANGS) {
        add(
          speech.factQuestionKey(fact.id),
          lang,
          speech.factQuestionText(fact, lang),
        )
        add(
          speech.factAnswerKey(fact.id),
          lang,
          speech.factAnswerText(fact, lang),
        )
      }
    }

    for (const question of gk.QUIZ) {
      for (const lang of LANGS) {
        add(
          speech.quizPromptKey(question.id),
          lang,
          speech.quizPromptText(question, lang),
        )
        add(
          speech.quizExplanationKey(question.id),
          lang,
          speech.quizExplanationText(question, lang),
        )
      }
    }

    for (const [uiKey, value] of Object.entries(speech.UI_SPEECH)) {
      for (const lang of LANGS) {
        add(speech.uiSpeechKey(uiKey), lang, value[lang])
      }
    }

    return clips
  } finally {
    await server.close()
  }
}

function synthesize(clip) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      edgeBin,
      [
        '--voice',
        clip.voice,
        '--rate=+0%',
        '--text',
        clip.text,
        '--write-media',
        clip.file,
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    )
    let stderr = ''
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString()
    })
    child.on('error', reject)
    child.on('close', (code) => {
      if (code === 0) resolve()
      else
        reject(
          new Error(
            `edge-tts exited with ${code}: ${stderr.trim().slice(0, 300)}`,
          ),
        )
    })
  })
}

async function processClip(clip) {
  if (!force) {
    try {
      const existing = await stat(clip.file)
      if (existing.size >= MIN_BYTES) return 'skipped'
    } catch {
      // not generated yet
    }
  }

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await mkdir(path.dirname(clip.file), { recursive: true })
      await synthesize(clip)
      const result = await stat(clip.file)
      if (result.size < MIN_BYTES) {
        throw new Error(`file too small (${result.size} bytes)`)
      }
      return 'generated'
    } catch (error) {
      if (attempt === 3) {
        return {
          error: error instanceof Error ? error.message : String(error),
        }
      }
      await sleep(700 * attempt + Math.random() * 500)
    }
  }
  return { error: 'unknown error' }
}

const onlyArg = args.find((arg) => arg.startsWith('--only='))
const only = onlyArg ? onlyArg.slice('--only='.length) : ''
let clips = await loadClipManifest()
if (only) clips = clips.filter((clip) => clip.key.startsWith(only))
console.log(
  `Edge TTS: ${clips.length} clips to check (voices: ${[...new Set(clips.map((c) => c.voice))].join(', ')})`,
)

let cursor = 0
let generated = 0
let skipped = 0
const failures = []
let lastLogged = 0

async function worker() {
  while (true) {
    const index = cursor
    cursor += 1
    if (index >= clips.length) return
    const clip = clips[index]
    const result = await processClip(clip)
    if (result === 'skipped') {
      skipped += 1
    } else if (result === 'generated') {
      generated += 1
    } else {
      failures.push({ clip, error: result.error })
      console.error(`FAILED ${clip.relative}: ${result.error}`)
    }
    const finished = generated + skipped + failures.length
    if (finished - lastLogged >= 20) {
      lastLogged = finished
      console.log(
        `  ${finished}/${clips.length} (${generated} generated, ${skipped} skipped, ${failures.length} failed)`,
      )
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()))

console.log(
  `DONE: ${generated} generated, ${skipped} skipped, ${failures.length} failed`,
)
if (failures.length > 0) {
  process.exitCode = 1
}
