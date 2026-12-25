<p align="center">
  <img src="public/icon-192.png" width="96" height="96" alt="Reel Recall app icon">
</p>

# Reel Recall — WBPSC Clerkship GK

**Live app:** <https://akashdeep000.github.io/psc-exam/>

A mobile-first, offline-ready React app that turns the WBPSC Clerkship GK memory hub into short **audio-visual reels**. Related facts are grouped into one reel, each reel ends with a quick quiz, and anything missed comes back **2 reels later** through the Miss-Loop.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check + production build + PWA service worker
pnpm preview    # serve the built app
pnpm test       # Vitest (data integrity, 710 audio clips, Miss-Loop, SRS, saved state)
pnpm lint       # oxlint
```

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds with `VITE_BASE_PATH=/psc-exam/` and deploys `dist/` to GitHub Pages on every push to `main`.

## What's inside

- **31 reels / 142 facts** from both attached memory-hub pages, with English and বাংলা text.
- **Neural TTS audio** — Deepgram voices: English **Hannah** (`flux-hannah-en`) and বাংলা **Sumaiya** (`flux-sumaiya-bn`). The 710 MP3 clips are generated in advance and bundled, so playback works in Chrome, Safari, Firefox and Edge with no API key at runtime.
- **Reel controls** — play/pause, previous/next, **0.85× / 1× / 1.25×**, auto-advance on/off, swipe up/down, `↑`/`↓` (also `←`/`→`), `Space` pause/resume, `R` reveal.
- **Mnemonic hook at the bottom of every reel**, e.g. *“Food = Rome [FAO/WFP] · Money = DC [World Bank/IMF]”*.
- **Quick quiz after every reel** — curated PYQ-style MCQs plus self-graded recall checks.
- **Miss-Loop** — a missed quiz item is automatically added to the quiz of the reel exactly **2 reels later**. Answer it correctly to clear it; miss it again and it returns 2 reels after that. The Sprint page shows the queue and lets you jump to the due reel.
- **20-Q Rapid Mock** with +1 / −0.25 scoring and a review list.
- **Weak Drill** for facts you missed, plus a searchable **Fact Library** with a “Hide answers” active-recall mode.
- **4-Hour Sprint** page with a progress ring, route, weak-fact list, Miss-Loop queue and all settings.
- **PWA** — installable, precached and verified to load offline after the first visit. Heard audio clips are cached at runtime by the service worker.
- Progress, settings and Miss-Loop queue are saved in `localStorage`.

## Data and content

- `src/data/source.en.json` and `src/data/source.bn.json` are the `FACTS`, `QUIZ`, `TIMELINE` and `WEIGHTAGE` arrays extracted from the two supplied HTML files.
- `src/data/gk.ts` merges them into `FACTS`, adds the extra facts that only appeared in the visual sections (Census 2011 bars, WB parks map, ISRO rail, ancient/medieval cards), defines the 31 reel groupings and mnemonics, and adds 13 reel-specific MCQs to the 20 original ones.
- The 20-Q Rapid Mock uses only the original 20 questions. `QUIZ` contains all 33 questions used by reel quizzes.
- `public/audio/` contains 710 neural TTS clips: 568 fact clips (142 facts × 2 languages × question/answer), 132 quiz clips (33 questions × 2 languages × prompt/explanation) and 10 UI clips.

### Separate TTS script

The text you read on screen is never rewritten for speech. The spoken script lives in its own layer:

- `src/lib/speechText.ts` → `naturalizeForSpeech()` expands abbreviations (`WB` → West Bengal, `CJI` → Chief Justice of India, `FAO` → F A O), dates, units, brackets, symbols and chemical formulas. `ttsTextForClip(clipKey, lang, displayText)` is the single entry point used by both the audio generator and the runtime fallback.
- `src/data/tts.ts` → `TTS_OVERRIDES` holds hand-written spoken text for clips where automatic naturalisation is not enough: formulas (`NaHCO₃` → sodium bicarbonate), ₹ amounts, Roman-numeral polity parts, the HQ memory hooks, and similar lines.
- To fix a pronunciation, edit the override in `src/data/tts.ts`, then regenerate just that clip:

  ```bash
  DEEPGRAM_API_KEY=... pnpm generate:audio --only=facts/wb26_gov --force
  ```

The invariant is tested in `src/lib/speechText.test.ts`: all 710 clips have non-empty speech text with no leftover `₹`, `★`, `→`, `·`, `*`, dash or subscript characters.

### Neural TTS audio

- The app plays bundled **Deepgram** neural TTS clips as `<audio>` elements, with the 0.85× / 1× / 1.25× speed control applied through `playbackRate`.
- Default voices: English **Hannah** (`flux-hannah-en`), Bengali **Sumaiya** (`flux-sumaiya-bn`).
- Audio is synthesized **at build time** and committed as MP3s. The API key is only needed when regenerating clips and is never written into the repo.

  ```bash
  export DEEPGRAM_API_KEY=...                  # use your own key; never commit it
  pnpm generate:audio                          # fill in missing/old clips, skip existing valid ones
  pnpm generate:audio --force                  # rebuild all 710 clips
  pnpm generate:audio --only=ui --force        # rebuild only one prefix
  ```

  Optional flags: `--concurrency=6`, `--only=facts/wb26_gov`, `--provider=deepgram`.
- Optional Edge TTS provider (requires the Python `edge-tts` CLI):

  ```bash
  pip install edge-tts
  EDGE_TTS_BIN=edge-tts pnpm generate:audio --provider=edge --force
  ```

  That uses English `en-IN-NeerjaNeural` and Bengali `bn-IN-TanishaaNeural`. The npm package `edge-tts-universal` v1.4.0 documents that its browser build only works inside Microsoft Edge, and its Node synthesis path is rejected by the current service, so Edge audio is generated out-of-browser when this optional provider is used.
- Runtime fallback: if a neural clip is missing or cannot load (for example an uncached clip while offline), the app falls back to the browser's own speech synthesis using the same separate TTS script, and then to timed captions.

## Project structure

```text
src/
  App.tsx                 app shell, tabs, header language switch
  App.css                 mobile-first design system
  components/
    ReelPlayer.tsx        reel stage, TTS state machine, swipe/keyboard, quizzes, playlist
    QuizPage.tsx          20-Q mock + weak drill
    Library.tsx          searchable fact library, hide-answer mode
    SprintPage.tsx       4-hour route, stats, Miss-Loop queue, settings/reset
  hooks/
    useSpeech.ts          bundled TTS playback + Web Speech fallback + watchdog
    useSoundEffects.ts   tiny Web Audio chimes
    useSprintStore.ts     localStorage persistence and actions
    useNow.ts             clock for due/weak status
  lib/
    reelQuiz.ts           reel quiz building + Miss-Loop scheduling
    speechText.ts         voices, separate TTS script, naturalisation, clip keys
    audio.ts               clip URL under Vite's base path
    srs.ts                 short-interval spaced repetition (1m / 8m / 30m / 2h)
    copy.ts                bilingual UI strings
  data/
    gk.ts                  facts, reels, quiz bank, mnemonics
    tts.ts                 hand-written TTS overrides (formulas, hooks, names)
    source.en.json       original English data
    source.bn.json       original Bengali data
  types.ts
scripts/
  generate-audio.mjs      Deepgram/Edge TTS clip generator (Vite SSR)
  audio.test.ts           verifies all 710 clips exist and are non-empty
public/
  audio/                   bundled neural TTS MP3 clips
  icon-192.png, icon-512.png, apple-touch-icon.png, favicon.svg
```

## Notes on the source facts

The exam facts, dates, names and Bengali translations are taken from the supplied pages as-is; they were not independently re-researched. The added Census/map/ISRO/ancient cards repeat values that were shown only in infographics or the timeline, so they can be revised as reel facts too.
