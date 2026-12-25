import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import { FACT_BY_ID, REELS } from '../data/gk'
import type { useSoundEffects } from '../hooks/useSoundEffects'
import type { useSpeech } from '../hooks/useSpeech'
import { t } from '../lib/copy'
import {
  buildReelQuiz,
  missLoopCountForReel,
} from '../lib/reelQuiz'
import {
  UI_SPEECH,
  factAnswerKey,
  factAnswerText,
  factQuestionKey,
  factQuestionText,
  quizExplanationKey,
  quizExplanationText,
  quizPromptKey,
  quizPromptText,
} from '../lib/speechText'
import type {
  Fact,
  Grade,
  QuizItem,
  Settings,
  SprintState,
} from '../types'

const SPEEDS = [0.85, 1, 1.25] as const
const OPTION_LETTERS = ['A', 'B', 'C', 'D']

interface ReelPlayerProps {
  active: boolean
  state: SprintState
  selectedReelIndex: number
  onSelectReel: (index: number) => void
  markSeen: (factId: string) => void
  grade: (factIds: string[], grade: Grade) => void
  completeReel: (reelId: string) => void
  setLastReel: (reelId: string) => void
  scheduleMiss: (item: QuizItem, reelIndex: number) => void
  clearMiss: (key: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  speech: ReturnType<typeof useSpeech>
  sound: ReturnType<typeof useSoundEffects>
}

type Phase = 'facts' | 'quiz' | 'done'
type Feedback = 'correct' | 'wrong' | null

function padNumber(value: number): string {
  return String(value).padStart(2, '0')
}

function clampRate(rate: number): (typeof SPEEDS)[number] {
  return SPEEDS.find((speed) => Math.abs(speed - rate) < 0.01) ?? 1
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5H4Z" fill="currentColor" />
      {muted ? (
        <path
          d="m15.5 9.5 5 5m0-5-5 5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <>
          <path
            d="M15.5 9a4.2 4.2 0 0 1 0 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M18.2 6.3a8 8 0 0 1 0 11.4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}

export function ReelPlayer({
  active,
  state,
  selectedReelIndex,
  onSelectReel,
  markSeen,
  grade,
  completeReel,
  setLastReel,
  scheduleMiss,
  clearMiss,
  updateSettings,
  speech,
  sound,
}: ReelPlayerProps) {
  const { settings, completedReels, missLoop } = state
  const lang = settings.lang
  const reel = REELS[selectedReelIndex] ?? REELS[0]

  const facts = useMemo<Fact[]>(
    () =>
      reel.factIds
        .map((factId) => FACT_BY_ID[factId])
        .filter((fact): fact is Fact => Boolean(fact)),
    [reel],
  )

  const [started, setStarted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [playlistOpen, setPlaylistOpen] = useState(false)
  const [phase, setPhase] = useState<Phase>('facts')
  const [sceneIndex, setSceneIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [quizItems, setQuizItems] = useState<QuizItem[]>([])
  const [quizIndex, setQuizIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [recallRevealed, setRecallRevealed] = useState(false)
  const [session, setSession] = useState({ correct: 0, wrong: 0, missed: 0 })
  const seenKeyRef = useRef('')
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const pointerModeRef = useRef(true)

  const safeSceneIndex = Math.min(sceneIndex, Math.max(0, facts.length - 1))
  const currentFact = facts[safeSceneIndex]
  const currentQuiz = quizItems[quizIndex]

  const { speak, stop } = speech
  const { playReveal, playCorrect, playWrong, playComplete } = sound

  const progressPercent = useMemo(() => {
    const totalSteps = facts.length + 1
    if (phase === 'done') return 100
    if (phase === 'quiz') {
      const quizPart =
        quizItems.length > 0
          ? (quizIndex + (feedback ? 1 : 0)) / quizItems.length
          : 1
      return Math.min(100, ((facts.length + quizPart) / totalSteps) * 100)
    }
    return Math.min(100, ((safeSceneIndex + 1) / totalSteps) * 100)
  }, [
    facts.length,
    feedback,
    phase,
    quizIndex,
    quizItems.length,
    safeSceneIndex,
  ])

  const startQuiz = useCallback(() => {
    const items = buildReelQuiz(reel, missLoop)
    setQuizItems(items)
    setQuizIndex(0)
    setSelectedOption(null)
    setFeedback(null)
    setRecallRevealed(false)
    setSession({ correct: 0, wrong: 0, missed: 0 })
    if (items.length === 0) {
      setPhase('done')
      completeReel(reel.id)
    } else {
      setPhase('quiz')
    }
  }, [completeReel, missLoop, reel])

  // Every reel starts from its first fact. This is intentionally a reset effect
  // keyed by reel.id, so it runs only when the selected reel changes.
  // oxlint-disable react/set-state-in-effect
  useEffect(() => {
    setPhase('facts')
    setSceneIndex(0)
    setRevealed(false)
    setPaused(false)
    setPlaylistOpen(false)
    setQuizItems([])
    setQuizIndex(0)
    setSelectedOption(null)
    setFeedback(null)
    setRecallRevealed(false)
    setSession({ correct: 0, wrong: 0, missed: 0 })
    seenKeyRef.current = ''
    setLastReel(reel.id)
  }, [reel.id, setLastReel])
  // oxlint-enable react/set-state-in-effect

  // Count a fact as "seen" once it appears while the reel is running.
  useEffect(() => {
    if (!active || !started || phase !== 'facts' || !currentFact) return
    const key = `${reel.id}:${safeSceneIndex}`
    if (seenKeyRef.current === key) return
    seenKeyRef.current = key
    markSeen(currentFact.id)
  }, [
    active,
    started,
    phase,
    reel.id,
    safeSceneIndex,
    currentFact,
    markSeen,
  ])

  // The fact scene state machine: speak question → reveal → speak answer → next.
  useEffect(() => {
    if (
      !active ||
      !started ||
      paused ||
      playlistOpen ||
      phase !== 'facts' ||
      !currentFact
    ) {
      return
    }

    let cancelled = false
    let timer = 0
    const later = (fn: () => void, ms: number) => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (!cancelled) fn()
      }, ms)
    }

    const advance = () => {
      if (safeSceneIndex < facts.length - 1) {
        setRevealed(false)
        setSceneIndex(safeSceneIndex + 1)
      } else {
        startQuiz()
      }
    }

    const reveal = () => {
      if (cancelled) return
      setRevealed(true)
      playReveal()
      const answerText = factAnswerText(currentFact, lang)
      const spoke = speak(
        answerText,
        lang,
        () => {
          if (!cancelled && settings.autoplay) later(advance, 1200)
        },
        factAnswerKey(currentFact.id),
      )
      if (!spoke && settings.autoplay) {
        later(advance, Math.max(2600, answerText.split(/\s+/).length * 210))
      }
    }

    const questionText = factQuestionText(currentFact, lang)
    const spoke = speak(
      questionText,
      lang,
      () => {
        if (cancelled) return
        if (settings.autoplay) later(reveal, 650)
      },
      factQuestionKey(currentFact.id),
    )

    if (!spoke && settings.autoplay) {
      later(reveal, 1300 + questionText.split(/\s+/).length * 160)
    }

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      stop()
    }
  }, [
    active,
    started,
    paused,
    playlistOpen,
    phase,
    reel.id,
    safeSceneIndex,
    currentFact,
    facts.length,
    lang,
    settings.autoplay,
    settings.audio,
    settings.rate,
    startQuiz,
    speak,
    stop,
    playReveal,
  ])

  // Read the quiz prompt aloud when a quiz item appears.
  useEffect(() => {
    if (
      !active ||
      !started ||
      paused ||
      playlistOpen ||
      phase !== 'quiz' ||
      !currentQuiz
    ) {
      return
    }

    const prompt =
      currentQuiz.kind === 'mcq'
        ? quizPromptText(currentQuiz.question, lang)
        : factQuestionText(currentQuiz.fact, lang)
    const clipKey =
      currentQuiz.kind === 'mcq'
        ? quizPromptKey(currentQuiz.question.id)
        : factQuestionKey(currentQuiz.fact.id)

    speak(prompt, lang, undefined, clipKey)
    return () => stop()
  }, [
    active,
    started,
    paused,
    playlistOpen,
    phase,
    quizIndex,
    currentQuiz,
    lang,
    settings.audio,
    speak,
    stop,
  ])

  // Continue to the next reel a few seconds after the summary.
  useEffect(() => {
    if (
      !active ||
      !started ||
      paused ||
      playlistOpen ||
      phase !== 'done' ||
      !settings.autoplay
    ) {
      return
    }
    const timer = window.setTimeout(() => {
      onSelectReel((selectedReelIndex + 1) % REELS.length)
    }, 3200)
    return () => window.clearTimeout(timer)
  }, [
    active,
    started,
    paused,
    playlistOpen,
    phase,
    settings.autoplay,
    selectedReelIndex,
    onSelectReel,
  ])

  const goNextFact = useCallback(() => {
    if (phase !== 'facts') return
    stop()
    setRevealed(false)
    if (safeSceneIndex < facts.length - 1) {
      setSceneIndex(safeSceneIndex + 1)
    } else {
      startQuiz()
    }
  }, [phase, safeSceneIndex, facts.length, startQuiz, stop])

  const goPrevFact = useCallback(() => {
    if (phase !== 'facts') return
    stop()
    setRevealed(false)
    if (safeSceneIndex > 0) {
      setSceneIndex(safeSceneIndex - 1)
    } else if (selectedReelIndex > 0) {
      onSelectReel(selectedReelIndex - 1)
    }
  }, [phase, safeSceneIndex, selectedReelIndex, onSelectReel, stop])

  const manualReveal = () => {
    if (!currentFact || revealed) return
    stop()
    setRevealed(true)
    playReveal()
    if (started) {
      speak(
        factAnswerText(currentFact, lang),
        lang,
        undefined,
        factAnswerKey(currentFact.id),
      )
    }
  }

  const togglePause = () => {
    if (!started) {
      setStarted(true)
      setPaused(false)
      return
    }
    setPaused((value) => !value)
  }

  const startWithAudio = () => {
    setStarted(true)
    setPaused(false)
    if (!settings.audio) updateSettings({ audio: true })
  }

  const startCaptionsOnly = () => {
    setStarted(true)
    setPaused(false)
    if (settings.audio) updateSettings({ audio: false })
  }

  const cycleSpeed = () => {
    const current = clampRate(settings.rate)
    const next = SPEEDS[(SPEEDS.indexOf(current) + 1) % SPEEDS.length]
    updateSettings({ rate: next })
  }

  const toggleAudio = () => {
    if (settings.audio) stop()
    updateSettings({ audio: !settings.audio })
  }

  const answerMcq = (optionIndex: number) => {
    if (
      !currentQuiz ||
      currentQuiz.kind !== 'mcq' ||
      feedback !== null
    ) {
      return
    }

    const isCorrect = optionIndex === currentQuiz.question.ans
    setSelectedOption(optionIndex)
    setFeedback(isCorrect ? 'correct' : 'wrong')

    const question = currentQuiz.question
    const speakExplanation = () => {
      speak(
        quizExplanationText(question, lang),
        lang,
        isCorrect
          ? undefined
          : () =>
              speak(
                UI_SPEECH.missed_returns[lang],
                lang,
                undefined,
                'ui/missed_returns',
              ),
        quizExplanationKey(question.id),
      )
    }

    if (isCorrect) {
      grade(currentQuiz.factIds, 'good')
      if (currentQuiz.isMissLoop) clearMiss(currentQuiz.key)
      setSession((value) => ({ ...value, correct: value.correct + 1 }))
      playCorrect()
      speak(
        UI_SPEECH.correct[lang],
        lang,
        speakExplanation,
        'ui/correct',
      )
    } else {
      grade(currentQuiz.factIds, 'again')
      scheduleMiss(currentQuiz, selectedReelIndex)
      setSession((value) => ({
        ...value,
        wrong: value.wrong + 1,
        missed: value.missed + 1,
      }))
      playWrong()
      speak(
        UI_SPEECH.not_quite[lang],
        lang,
        speakExplanation,
        'ui/not_quite',
      )
    }
  }

  const revealRecall = () => {
    if (!currentQuiz || currentQuiz.kind !== 'recall' || recallRevealed) return
    setRecallRevealed(true)
    playReveal()
    speak(
      factAnswerText(currentQuiz.fact, lang),
      lang,
      undefined,
      factAnswerKey(currentQuiz.fact.id),
    )
  }

  const gradeRecall = (result: 'correct' | 'wrong') => {
    if (
      !currentQuiz ||
      currentQuiz.kind !== 'recall' ||
      !recallRevealed ||
      feedback !== null
    ) {
      return
    }

    setFeedback(result)
    if (result === 'correct') {
      grade(currentQuiz.factIds, 'good')
      if (currentQuiz.isMissLoop) clearMiss(currentQuiz.key)
      setSession((value) => ({ ...value, correct: value.correct + 1 }))
      playCorrect()
      speak(UI_SPEECH.correct[lang], lang, undefined, 'ui/correct')
    } else {
      grade(currentQuiz.factIds, 'again')
      scheduleMiss(currentQuiz, selectedReelIndex)
      setSession((value) => ({
        ...value,
        wrong: value.wrong + 1,
        missed: value.missed + 1,
      }))
      playWrong()
      speak(
        UI_SPEECH.missed_returns[lang],
        lang,
        undefined,
        'ui/missed_returns',
      )
    }
  }

  const continueQuiz = () => {
    stop()
    if (quizIndex < quizItems.length - 1) {
      setQuizIndex(quizIndex + 1)
      setSelectedOption(null)
      setFeedback(null)
      setRecallRevealed(false)
    } else {
      setPhase('done')
      completeReel(reel.id)
      playComplete()
    }
  }

  const replayReel = () => {
    stop()
    setPhase('facts')
    setSceneIndex(0)
    setRevealed(false)
    setPaused(false)
    setStarted(true)
    setQuizItems([])
    setQuizIndex(0)
    setSelectedOption(null)
    setFeedback(null)
    setRecallRevealed(false)
    setSession({ correct: 0, wrong: 0, missed: 0 })
  }

  // Keyboard controls (ignored while typing or while tabbing through controls).
  useEffect(() => {
    if (!active) return
    const markPointer = () => {
      pointerModeRef.current = true
    }
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        pointerModeRef.current = false
        return
      }
      const target = event.target as HTMLElement | null
      if (
        target &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      ) {
        return
      }
      // Buttons outside the reel (header, bottom nav) keep their own keys.
      // Inside the reel, a button focused with Tab keeps Space/Enter too;
      // after a mouse/touch click the reel shortcuts stay active instead.
      if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
        if (!target.closest('.reel-stage') || !pointerModeRef.current) return
      }
      if (playlistOpen) {
        if (event.key === 'Escape') setPlaylistOpen(false)
        return
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        if (phase === 'facts') {
          event.preventDefault()
          goNextFact()
        }
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        if (phase === 'facts') {
          event.preventDefault()
          goPrevFact()
        }
      } else if (event.key === ' ') {
        event.preventDefault()
        togglePause()
      } else if (event.key.toLowerCase() === 'r' && phase === 'facts') {
        manualReveal()
      }
    }
    window.addEventListener('pointerdown', markPointer, true)
    window.addEventListener('touchstart', markPointer, true)
    window.addEventListener('keydown', handler)
    return () => {
      window.removeEventListener('pointerdown', markPointer, true)
      window.removeEventListener('touchstart', markPointer, true)
      window.removeEventListener('keydown', handler)
    }
  })

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1 || playlistOpen) {
      touchStartRef.current = null
      return
    }
    const target = event.target as HTMLElement | null
    if (target?.closest('button, input, select, textarea, a')) {
      touchStartRef.current = null
      return
    }
    const touch = event.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start || phase !== 'facts') return
    const touch = event.changedTouches[0]
    if (!touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dy) < 64 || Math.abs(dy) > 180) return
    if (Math.abs(dx) > Math.abs(dy) * 0.8) return
    if (dy < 0) goNextFact()
    else goPrevFact()
  }

  const completed = completedReels.includes(reel.id)
  const autoRunning = started && !paused && settings.autoplay
  const nextIndex = (selectedReelIndex + 1) % REELS.length
  const nextReel = REELS[nextIndex]

  return (
    <section
      className={`screen reel-screen${active ? '' : ' is-hidden'}`}
      aria-label="GK reels"
    >
      <div
        className="reel-stage"
        style={{ '--accent': reel.accent } as CSSProperties}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="reel-topbar">
          <div className="reel-meta">
            <span className="reel-number">
              {t(lang, 'navReels')} {padNumber(selectedReelIndex + 1)} / {REELS.length}
            </span>
            <span className="chip chip-accent">{reel.kicker[lang]}</span>
            {completed && <span className="chip chip-done">✓</span>}
          </div>
          <div className="reel-top-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleAudio}
              aria-label={t(lang, settings.audio ? 'mute' : 'unmute')}
              title={t(lang, settings.audio ? 'mute' : 'unmute')}
            >
              <SpeakerIcon muted={!settings.audio} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setPlaylistOpen((value) => !value)}
              aria-label={t(lang, 'playlist')}
              title={t(lang, 'playlist')}
              aria-expanded={playlistOpen}
            >
              ☰
            </button>
          </div>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPercent)}
        >
          <span style={{ width: `${progressPercent}%` }} />
        </div>

        {playlistOpen ? (
          <div className="reel-panel playlist-panel">
            <div className="playlist-head">
              <h2>{t(lang, 'playlist')}</h2>
              <button
                type="button"
                className="chip-button"
                onClick={() => setPlaylistOpen(false)}
              >
                {t(lang, 'close')} ✕
              </button>
            </div>
            <div className="playlist-list">
              {REELS.map((item, index) => {
                const done = completedReels.includes(item.id)
                const due = missLoopCountForReel(missLoop, item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`playlist-item${
                      index === selectedReelIndex ? ' is-current' : ''
                    }`}
                    onClick={() => {
                      setPlaylistOpen(false)
                      onSelectReel(index)
                    }}
                  >
                    <span className="playlist-icon">{item.icon}</span>
                    <span className="playlist-text">
                      <strong>{item.title[lang]}</strong>
                      <small>
                        {item.factIds.length} {t(lang, 'facts')}
                        {due > 0 ? ` · ↩ ${due} Miss-Loop` : ''}
                      </small>
                    </span>
                    <span className="playlist-status">
                      {done ? '✓' : padNumber(index + 1)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : !started ? (
          <div className="reel-panel reel-intro">
            <div className="orb orb-xl" aria-hidden="true">
              <span>{reel.icon}</span>
            </div>
            <p className="eyebrow">
              {t(lang, 'appTagline')} · {facts.length} {t(lang, 'facts')}
            </p>
            <h1 className="intro-title">{reel.title[lang]}</h1>
            <div className="mnemonic-strip">
              <span className="mnemonic-label">
                🧠 {t(lang, 'mnemonic')}
              </span>
              <p>{reel.mnemonic[lang]}</p>
            </div>
            <div className="intro-actions">
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={startWithAudio}
              >
                ▶ {t(lang, 'playWithAudio')}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={startCaptionsOnly}
              >
                {t(lang, 'captionsOnly')}
              </button>
            </div>
            <p className="eyebrow voice-note-line">
              {t(lang, 'neuralVoiceReady')}
            </p>
            <p className="micro center">{t(lang, 'firstTapHint')}</p>
          </div>
        ) : phase === 'facts' && currentFact ? (
          <>
            <div className="reel-panel reel-scene">
              <div className="scene-head">
                <span className="scene-count">
                  {t(lang, 'factOf')} {safeSceneIndex + 1} / {facts.length}
                </span>
                {currentFact.pyq && (
                  <span className="badge badge-hot">★ PYQ</span>
                )}
              </div>

              <div
                className={`orb orb-main${revealed ? ' is-revealed' : ''}`}
                aria-hidden="true"
              >
                <span>{currentFact.icon}</span>
              </div>

              <h2 className="fact-question">{currentFact.q[lang]}</h2>

              {revealed ? (
                <div className="answer-box" aria-live="polite">
                  <span className="answer-label">{t(lang, 'answer')}</span>
                  <p className="fact-answer">{currentFact.a[lang]}</p>
                  <p className="fact-hook">{currentFact.hook[lang]}</p>
                </div>
              ) : (
                <div className="answer-locked">
                  {autoRunning ? (
                    <p className="thinking" role="status">
                      <span className="dot" />
                      <span className="dot" />
                      <span className="dot" />
                      <span>{t(lang, 'think')}</span>
                    </p>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-soft btn-block"
                      onClick={manualReveal}
                    >
                      👁 {t(lang, 'revealAnswer')}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="mnemonic-strip mnemonic-bottom">
              <span className="mnemonic-label">🧠 {t(lang, 'mnemonic')}</span>
              <p>{reel.mnemonic[lang]}</p>
            </div>

            <div className="reel-controls">
              <button
                type="button"
                className="ctrl-btn"
                onClick={goPrevFact}
                disabled={selectedReelIndex === 0 && safeSceneIndex === 0}
                aria-label={t(lang, 'previous')}
              >
                ← {t(lang, 'previous')}
              </button>
              <button
                type="button"
                className="play-btn"
                onClick={togglePause}
                aria-label={t(lang, paused ? 'play' : 'pause')}
                title={t(lang, paused ? 'play' : 'pause')}
              >
                {paused ? '▶' : '❚❚'}
              </button>
              <button
                type="button"
                className="ctrl-btn"
                onClick={goNextFact}
                aria-label={t(lang, 'next')}
              >
                {t(lang, 'next')} →
              </button>
            </div>

            <div className="reel-subcontrols">
              <button
                type="button"
                className="pill-btn"
                onClick={cycleSpeed}
                aria-label={`${t(lang, 'speed')}: ${settings.rate}×`}
              >
                ⚡ {settings.rate}×
              </button>
              <button
                type="button"
                className={`pill-btn${settings.autoplay ? ' is-on' : ''}`}
                onClick={() =>
                  updateSettings({ autoplay: !settings.autoplay })
                }
                aria-pressed={settings.autoplay}
              >
                {t(lang, 'autoAdvance')}: {t(lang, settings.autoplay ? 'on' : 'off')}
              </button>
              <span className="hint">{t(lang, 'swipeHint')}</span>
            </div>
          </>
        ) : phase === 'quiz' && currentQuiz ? (
          <div className="reel-panel quiz-panel">
            <div className="scene-head">
              <span className="scene-count">
                {t(lang, 'quickQuiz')} · {quizIndex + 1} / {quizItems.length}
              </span>
              {currentQuiz.isMissLoop && (
                <span className="badge badge-loop">
                  ↩ {t(lang, 'missLoopReturn')}
                </span>
              )}
            </div>

            {currentQuiz.kind === 'mcq' ? (
              <>
                <p className="eyebrow">{t(lang, 'quickCheck')}</p>
                <h2 className="quiz-question">
                  {currentQuiz.question.q[lang]}
                </h2>
                <div className="quiz-options">
                  {currentQuiz.question.opts.map((option, index) => {
                    const isCorrect = index === currentQuiz.question.ans
                    const isSelected = index === selectedOption
                    const classes = ['quiz-option']
                    if (feedback && isCorrect) classes.push('is-correct')
                    if (feedback && isSelected && !isCorrect) {
                      classes.push('is-wrong')
                    }
                    return (
                      <button
                        key={index}
                        type="button"
                        className={classes.join(' ')}
                        onClick={() => answerMcq(index)}
                        disabled={feedback !== null}
                      >
                        <span className="opt-letter">
                          {OPTION_LETTERS[index]}
                        </span>
                        <span>{option[lang]}</span>
                        {feedback && isCorrect && (
                          <span className="opt-mark">✓</span>
                        )}
                        {feedback && isSelected && !isCorrect && (
                          <span className="opt-mark">✕</span>
                        )}
                      </button>
                    )
                  })}
                </div>
                {feedback && (
                  <div className={`feedback is-${feedback}`} role="status">
                    <strong>
                      {feedback === 'correct'
                        ? `✅ ${t(lang, 'correct')}`
                        : `❌ ${t(lang, 'notQuite')}`}
                    </strong>
                    <p>{currentQuiz.question.exp[lang]}</p>
                    {feedback === 'wrong' && (
                      <p className="miss-note">
                        ↩ {t(lang, 'missedReturns')}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="eyebrow">{t(lang, 'quickRecall')}</p>
                <h2 className="quiz-question">
                  {currentQuiz.fact.q[lang]}
                </h2>
                {!recallRevealed ? (
                  <div className="recall-prompt">
                    <p className="micro center">{t(lang, 'recallHint')}</p>
                    <button
                      type="button"
                      className="btn btn-soft btn-block"
                      onClick={revealRecall}
                    >
                      👁 {t(lang, 'showAnswer')}
                    </button>
                  </div>
                ) : (
                  <div className="answer-box" aria-live="polite">
                    <span className="answer-label">
                      {t(lang, 'answer')}
                    </span>
                    <p className="fact-answer">
                      {currentQuiz.fact.a[lang]}
                    </p>
                    <p className="fact-hook">
                      {currentQuiz.fact.hook[lang]}
                    </p>
                  </div>
                )}

                {recallRevealed && feedback === null && (
                  <div className="recall-grade">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => gradeRecall('wrong')}
                    >
                      ❌ {t(lang, 'missedIt')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => gradeRecall('correct')}
                    >
                      ✅ {t(lang, 'gotIt')}
                    </button>
                  </div>
                )}

                {feedback && (
                  <div className={`feedback is-${feedback}`} role="status">
                    <strong>
                      {feedback === 'correct'
                        ? `✅ ${t(lang, 'correct')}`
                        : `❌ ${t(lang, 'missedIt')}`}
                    </strong>
                    {feedback === 'wrong' && (
                      <p className="miss-note">
                        ↩ {t(lang, 'missedReturns')}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            {feedback && (
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={continueQuiz}
              >
                {quizIndex < quizItems.length - 1
                  ? `${t(lang, 'continue')} →`
                  : `${t(lang, 'finishReel')} →`}
              </button>
            )}
          </div>
        ) : (
          <div className="reel-panel reel-done">
            <div className="orb orb-lg" aria-hidden="true">
              <span>{reel.icon}</span>
            </div>
            <p className="eyebrow">{t(lang, 'appTagline')}</p>
            <h2 className="intro-title">{t(lang, 'reelComplete')}</h2>
            <p className="done-subtitle">{reel.title[lang]}</p>

            <div className="done-stats">
              <div className="done-stat is-good">
                <strong>{session.correct}</strong>
                <span>{t(lang, 'correctCount')}</span>
              </div>
              <div className="done-stat is-warn">
                <strong>{session.wrong}</strong>
                <span>{t(lang, 'toReview')}</span>
              </div>
            </div>

            {session.missed > 0 && (
              <p className="loop-note">
                ↩ {t(lang, 'missLoopQueued')}
              </p>
            )}

            <div className="mnemonic-strip">
              <span className="mnemonic-label">
                🧠 {t(lang, 'mnemonic')}
              </span>
              <p>{reel.mnemonic[lang]}</p>
            </div>

            <div className="intro-actions">
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => onSelectReel(nextIndex)}
              >
                {t(lang, 'nextReel')}: {nextReel.icon}{' '}
                {nextReel.kicker[lang]} →
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={replayReel}
              >
                ↻ {t(lang, 'replayReel')}
              </button>
            </div>

            {settings.autoplay && (
              <p className="micro center">{t(lang, 'autoNext')}…</p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
