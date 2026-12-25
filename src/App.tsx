import { useCallback, useEffect, useState } from 'react'
import { Library } from './components/Library'
import { QuizPage, type QuizMode } from './components/QuizPage'
import { ReelPlayer } from './components/ReelPlayer'
import { SprintPage } from './components/SprintPage'
import { REELS } from './data/gk'
import { useSoundEffects } from './hooks/useSoundEffects'
import { useSpeech } from './hooks/useSpeech'
import { useSprintStore } from './hooks/useSprintStore'
import { t } from './lib/copy'
import type { Lang } from './types'
import './App.css'

type Tab = 'reels' | 'quiz' | 'library' | 'sprint'

const NAV_ITEMS: { tab: Tab; label: Parameters<typeof t>[1] }[] = [
  { tab: 'reels', label: 'navReels' },
  { tab: 'quiz', label: 'navQuiz' },
  { tab: 'library', label: 'navLibrary' },
  { tab: 'sprint', label: 'navSprint' },
]

function NavIcon({ tab }: { tab: Tab }) {
  if (tab === 'reels') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="3"
          y="4"
          width="18"
          height="16"
          rx="4"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M10 9.2v5.6l4.6-2.8L10 9.2Z"
          fill="currentColor"
        />
      </svg>
    )
  }
  if (tab === 'quiz') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="m8.5 11.5 2.6 2.6 5.4-5.4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="3.2"
          y="3.2"
          width="17.6"
          height="17.6"
          rx="4.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    )
  }
  if (tab === 'library') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4.5 5.2c2.6-.6 5.1-.2 7.5 1.3 2.4-1.5 4.9-1.9 7.5-1.3v13.2c-2.6-.6-5.1-.2-7.5 1.3-2.4-1.5-4.9-1.9-7.5-1.3V5.2Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M12 6.5v13.2"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="13.2"
        r="7.6"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 9.4v4l2.6 1.8M9.2 2.8h5.6M12 2.8v2.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function App() {
  const store = useSprintStore()
  const { state } = store
  const lang = state.settings.lang

  const speech = useSpeech({
    enabled: state.settings.audio,
    lang,
    voiceURI: state.settings.voiceURI,
    rate: state.settings.rate,
  })
  const sound = useSoundEffects(state.settings.sfx)

  const [tab, setTab] = useState<Tab>('reels')
  const [quizMode, setQuizMode] = useState<QuizMode>('mock')
  const [playerKey, setPlayerKey] = useState(0)
  const [selectedReelIndex, setSelectedReelIndex] = useState(() => {
    const index = REELS.findIndex((reel) => reel.id === state.lastReelId)
    return index >= 0 ? index : 0
  })

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const switchLanguage = (nextLang: Lang) => {
    if (nextLang === lang) return
    store.updateSettings({ lang: nextLang })
  }

  const openWeakDrill = useCallback(() => {
    setQuizMode('weak')
    setTab('quiz')
  }, [])

  const openReelById = useCallback((reelId: string) => {
    const index = REELS.findIndex((reel) => reel.id === reelId)
    if (index >= 0) setSelectedReelIndex(index)
    setTab('reels')
  }, [])

  const handleResetProgress = useCallback(() => {
    store.resetProgress()
    setSelectedReelIndex(0)
    setPlayerKey((value) => value + 1)
  }, [store])

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              ▶
            </div>
            <div className="brand-copy">
              <strong>{t(lang, 'appName')}</strong>
              <span>{t(lang, 'appTagline')}</span>
            </div>
          </div>
          <div
            className="segmented segmented-small lang-toggle"
            role="group"
            aria-label={t(lang, 'language')}
          >
            <button
              type="button"
              className={lang === 'en' ? 'is-active' : ''}
              onClick={() => switchLanguage('en')}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
            <button
              type="button"
              className={lang === 'bn' ? 'is-active' : ''}
              onClick={() => switchLanguage('bn')}
              aria-pressed={lang === 'bn'}
            >
              বাং
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <ReelPlayer
          key={playerKey}
          active={tab === 'reels'}
          state={state}
          selectedReelIndex={selectedReelIndex}
          onSelectReel={setSelectedReelIndex}
          markSeen={store.markSeen}
          grade={store.grade}
          completeReel={store.completeReel}
          setLastReel={store.setLastReel}
          scheduleMiss={store.scheduleMiss}
          clearMiss={store.clearMiss}
          updateSettings={store.updateSettings}
          speech={speech}
          sound={sound}
        />

        {tab === 'quiz' && (
          <QuizPage
            active
            mode={quizMode}
            onModeChange={setQuizMode}
            state={state}
            grade={store.grade}
            recordMock={store.recordMock}
            speech={speech}
            sound={sound}
          />
        )}

        {tab === 'library' && <Library active state={state} />}

        {tab === 'sprint' && (
          <SprintPage
            active
            state={state}
            speech={speech}
            updateSettings={store.updateSettings}
            resetProgress={handleResetProgress}
            onContinueReels={() => setTab('reels')}
            onPracticeWeak={openWeakDrill}
            onOpenReel={openReelById}
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        <div className="bottom-nav-inner">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.tab}
              type="button"
              className={`nav-btn${tab === item.tab ? ' is-active' : ''}`}
              onClick={() => setTab(item.tab)}
              aria-current={tab === item.tab ? 'page' : undefined}
            >
              <NavIcon tab={item.tab} />
              <span>{t(lang, item.label)}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
