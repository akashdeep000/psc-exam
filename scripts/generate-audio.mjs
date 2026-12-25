#!/usr/bin/env node
/**
 * Generates the bundled neural TTS clips in public/audio.
 *
 * Audio is synthesized at build time and committed as MP3 files, so the static
 * app can play the same voices in every browser without shipping an API key.
 * The spoken script is separate from the on-screen text (see src/data/tts.ts
 * and src/lib/speechText.ts).
 *
 * Default provider: Deepgram
 *   DEEPGRAM_API_KEY=... pnpm generate:audio --force
 *   English: flux-hannah-en · Bengali: flux-sumaiya-bn
 *
 * Optional provider: Microsoft Edge TTS (requires the Python `edge-tts` CLI)
 *   EDGE_TTS_BIN=edge-tts pnpm generate:audio --provider=edge --force
 *
 * Options:
 *   --force              regenerate files that already exist
 *   --concurrency=4     parallel synthesis requests
 *   --only=ui            only generate keys starting with this prefix
 *   --provider=deepgram  deepgram (default) or edge
 */
import { spawn } from 'node:child_process'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const force = args.includes('--force')
const option = (name) => {
  const prefix = `--${name}=`
  const hit = args.find((arg) => arg.startsWith(prefix))
  return hit ? hit.slice(prefix.length) : ''
}
const concurrency = Math.max(1, Number(option('concurrency')) || 4)
const provider = option('provider') || process.env.TTS_PROVIDER || 'deepgram'
const only = option('only')
const edgeBin = process.env.EDGE_TTS_BIN || 'edge-tts'
const deepgramKey = process.env.DEEPGRAM_API_KEY || ''
const MIN_BYTES = 1000
const LANGS = ['en', 'bn']
const DEEPGRAM_URL = 'https://api.deepgram.com/v2/speak'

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

    const add = (key, lang, displayText) => {
      if (!displayText || !displayText.trim()) return
      const relative = `audio/${key}.${lang}.mp3`
      if (seen.has(relative)) return
      seen.add(relative)
      clips.push({
        key,
        lang,
        // The spoken script is separate from the on-screen text.
        text: speech.ttsTextForClip(key, lang, displayText),
        relative,
        file: path.join(root, 'public', relative),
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

    return { clips, speech }
  } finally {
    await server.close()
  }
}

function synthesizeEdge(clip, voiceModel) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      edgeBin,
      [
        '--voice',
        voiceModel,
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

async function synthesizeDeepgram(clip, voiceModel) {
  const url = `${DEEPGRAM_URL}?model=${encodeURIComponent(voiceModel)}&speed=1&expressivity=0`
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Token ${deepgramKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: clip.text }),
    signal: AbortSignal.timeout(45_000),
  })
  if (!response.ok) {
    const body = await response.text().catch(() => '')
    throw new Error(
      `Deepgram HTTP ${response.status}: ${body.slice(0, 300)}`,
    )
  }
  const audio = Buffer.from(await response.arrayBuffer())
  await writeFile(clip.file, audio)
}

const { clips: allClips, speech } = await loadClipManifest()
const voices = speech.TTS_VOICES[provider]
if (!voices) {
  console.error(
    `Unknown provider "${provider}". Use --provider=deepgram or --provider=edge.`,
  )
  process.exit(1)
}
if (provider === 'deepgram' && !deepgramKey) {
  console.error(
    'DEEPGRAM_API_KEY is required for --provider=deepgram. Export it in your shell (never commit it).',
  )
  process.exit(1)
}

let clips = allClips
if (only) clips = clips.filter((clip) => clip.key.startsWith(only))

// If the provider or a voice changed since the last full run, old MP3 files
// are stale even though their file size looks valid. Rebuild them.
let forceAll = force
if (clips.length === allClips.length) {
  try {
    const previous = JSON.parse(
      await readFile(path.join(root, 'public', 'audio', 'manifest.json'), 'utf8'),
    )
    const voiceChanged =
      previous?.provider !== provider ||
      previous?.voices?.en?.model !== voices.en.model ||
      previous?.voices?.bn?.model !== voices.bn.model
    if (voiceChanged && !forceAll) {
      console.log('Provider or voice changed since last run: regenerating all clips.')
      forceAll = true
    }
  } catch {
    // No manifest yet: normal first run.
  }
}

console.log(
  `${provider === 'deepgram' ? 'Deepgram' : 'Edge'} TTS: ${clips.length} clips ` +
    `(English: ${voices.en.model}, Bengali: ${voices.bn.model})`,
)

let cursor = 0
let generated = 0
let skipped = 0
const failures = []
let lastLogged = 0

async function processClip(clip) {
  if (!forceAll) {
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
      const voiceModel = voices[clip.lang].model
      if (provider === 'deepgram') {
        await synthesizeDeepgram(clip, voiceModel)
      } else {
        await synthesizeEdge(clip, voiceModel)
      }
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

if (failures.length === 0 && clips.length === allClips.length) {
  await writeFile(
    path.join(root, 'public', 'audio', 'manifest.json'),
    `${JSON.stringify(
      {
        provider,
        voices: {
          en: voices.en,
          bn: voices.bn,
        },
        totalClips: allClips.length,
        lastRunClips: clips.length,
        generatedAt: new Date().toISOString(),
      },
      null,
      2,
    )}\n`,
  )
}

console.log(
  `DONE: ${generated} generated, ${skipped} skipped, ${failures.length} failed`,
)
if (failures.length > 0) {
  process.exitCode = 1
}
