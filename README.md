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
pnpm test       # Vitest (data integrity, Miss-Loop, SRS, saved state)
pnpm lint       # oxlint
```

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds with `VITE_BASE_PATH=/psc-exam/` and deploys `dist/` to GitHub Pages on every push to `main`.

## What's inside

- **31 reels / 142 facts** from both attached memory-hub pages, with English and বাংলা text.
- **Audio with browser TTS only** — the Web Speech API (`speechSynthesis`), no audio files and no API key. Voice, speed and language are adjustable.
- **Reel controls** — play/pause, previous/next, **0.85× / 1× / 1.25×**, auto-advance on/off, swipe up/down, `↑`/`↓` (also `←`/`→`), `Space` pause/resume, `R` reveal.
- **Mnemonic hook at the bottom of every reel**, e.g. *“Food = Rome [FAO/WFP] · Money = DC [World Bank/IMF]”*.
- **Quick quiz after every reel** — curated PYQ-style MCQs plus self-graded recall checks.
- **Miss-Loop** — a missed quiz item is automatically added to the quiz of the reel exactly **2 reels later**. Answer it correctly to clear it; miss it again and it returns 2 reels after that. The Sprint page shows the queue and lets you jump to the due reel.
- **20-Q Rapid Mock** with +1 / −0.25 scoring and a review list.
- **Weak Drill** for facts you missed, plus a searchable **Fact Library** with a “Hide answers” active-recall mode.
- **4-Hour Sprint** page with a progress ring, route, weak-fact list, Miss-Loop queue and all settings.
- **PWA** — installable, precached and verified to load offline after the first visit.
- Progress, settings and Miss-Loop queue are saved in `localStorage`.

## Data and content

- `src/data/source.en.json` and `src/data/source.bn.json` are the `FACTS`, `QUIZ`, `TIMELINE` and `WEIGHTAGE` arrays extracted from the two supplied HTML files.
- `src/data/gk.ts` merges them into `FACTS`, adds the extra facts that only appeared in the visual sections (Census 2011 bars, WB parks map, ISRO rail, ancient/medieval cards), defines the 31 reel groupings and mnemonics, and adds 13 reel-specific MCQs to the 20 original ones.
- The 20-Q Rapid Mock uses only the original 20 questions. `QUIZ` contains all 33 questions used by reel quizzes.

### Voice notes

- Voices come from the browser/OS. Android Chrome and iOS Safari usually expose English voices; Bengali voice availability depends on the device.
- If বাংলা is selected but no Bengali voice exists, the UI says so and the app speaks the English version while keeping the Bengali captions on screen.
- The first tap on “Play with audio” unlocks browser speech. Browsers may still pause TTS when the tab is sent to the background.
- Speech is capped by a watchdog timer, so a browser that never fires `onend` cannot freeze a reel.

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
    useSpeech.ts          Web Speech API wrapper, voice selection, fallback + watchdog
    useSoundEffects.ts   tiny Web Audio chimes
    useSprintStore.ts     localStorage persistence and actions
  lib/
    reelQuiz.ts           reel quiz building + Miss-Loop scheduling
    srs.ts                 short-interval spaced repetition (1m / 8m / 30m / 2h)
    copy.ts                bilingual UI strings
  data/
    gk.ts                  facts, reels, quiz bank, mnemonics
    source.en.json       original English data
    source.bn.json       original Bengali data
  types.ts
public/
  icon-192.png, icon-512.png, apple-touch-icon.png, favicon.svg
```

## Notes on the source facts

The exam facts, dates, names and Bengali translations are taken from the supplied pages as-is; they were not independently re-researched. The added Census/map/ISRO/ancient cards repeat values that were shown only in infographics or the timeline, so they can be revised as reel facts too.
