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
- **Edge Neural TTS audio** — Microsoft Edge online TTS voices: English **Neerja** (`en-IN-NeerjaNeural`) and বাংলা **Tanishaa** (`bn-IN-TanishaaNeural`). The 710 MP3 clips are generated in advance and bundled, so playback works in Chrome, Safari, Firefox and Edge with no API key at runtime.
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
- `public/audio/` contains 710 Edge TTS clips: 568 fact clips (142 facts × 2 languages × question/answer), 132 quiz clips (33 questions × 2 languages × prompt/explanation) and 10 UI clips.

### Edge TTS audio

- The app speaks with **Edge Neural TTS** clips played as `<audio>` elements, with the 0.85× / 1× / 1.25× speed control applied through `playbackRate`.
- Voices: English `en-IN-NeerjaNeural`, Bengali `bn-IN-TanishaaNeural`.
- Regenerate the clips (only when content or voices change) with the maintained Python `edge-tts` CLI:

  ```bash
  pip install edge-tts
  EDGE_TTS_BIN=edge-tts pnpm generate:audio            # skip existing valid clips
  EDGE_TTS_BIN=edge-tts pnpm generate:audio --force    # rebuild all 710
  ```

  Optional flags: `--concurrency=4` and `--only=ui` / `--only=facts/wb26_gov`.
- Edge TTS uses a WebSocket with custom headers. The npm package `edge-tts-universal` v1.4.0 notes that its browser build only works inside Microsoft Edge, and its current Node build receives HTTP 403 from the service. Synthesizing at build time with the maintained `edge-tts` implementation and shipping static MP3s avoids that limitation completely.
- Runtime fallback: if an Edge clip is missing or cannot load (for example an uncached clip while offline), the app falls back to the browser's own speech synthesis for the same text, and then to timed captions.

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
    useSpeech.ts          Edge TTS audio playback + Web Speech fallback + watchdog
    useSoundEffects.ts   tiny Web Audio chimes
    useSprintStore.ts     localStorage persistence and actions
    useNow.ts             clock for due/weak status
  lib/
    reelQuiz.ts           reel quiz building + Miss-Loop scheduling
    speechText.ts         Edge voices, spoken text and deterministic clip keys
    audio.ts               clip URL under Vite's base path
    srs.ts                 short-interval spaced repetition (1m / 8m / 30m / 2h)
    copy.ts                bilingual UI strings
  data/
    gk.ts                  facts, reels, quiz bank, mnemonics
    source.en.json       original English data
    source.bn.json       original Bengali data
  types.ts
scripts/
  generate-audio.mjs      Edge TTS clip generator (Vite SSR + edge-tts CLI)
  audio.test.ts           verifies all 710 clips exist and are non-empty
public/
  audio/                   bundled Edge Neural TTS MP3 clips
  icon-192.png, icon-512.png, apple-touch-icon.png, favicon.svg
```

## Notes on the source facts

The exam facts, dates, names and Bengali translations are taken from the supplied pages as-is; they were not independently re-researched. The added Census/map/ISRO/ancient cards repeat values that were shown only in infographics or the timeline, so they can be revised as reel facts too.
