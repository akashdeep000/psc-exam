import { useEffect, useMemo, useState } from 'react'
import {
  FACT_BY_ID,
  FACTS,
  QUIZ_BY_ID,
  REELS,
  REEL_BY_ID,
} from '../data/gk'
import { useNow } from '../hooks/useNow'
import type { useSpeech } from '../hooks/useSpeech'
import { t } from '../lib/copy'
import {
  DEFAULT_TTS_PROVIDER,
  TTS_VOICES,
  UI_SPEECH,
} from '../lib/speechText'
import { isDue, isMastered, isWeak } from '../lib/srs'
import type { Settings, SprintState } from '../types'

const RATES = [0.85, 1, 1.25] as const

interface SprintPageProps {
  active: boolean
  state: SprintState;
  speech: ReturnType<typeof useSpeech>
  updateSettings: (patch: Partial<Settings>) => void
  resetProgress: () => void
  onContinueReels: () => void
  onPracticeWeak: () => void
  onOpenReel: (reelId: string) => void
}

function scoreLabel(score: number | null): string {
  if (score === null) return '—'
  if (Number.isInteger(score)) return String(score)
  return score.toFixed(2).replace(/0$/, '')
}

export function SprintPage({
  active,
  state,
  speech,
  updateSettings,
  resetProgress,
  onContinueReels,
  onPracticeWeak,
  onOpenReel,
}: SprintPageProps) {
  const lang = state.settings.lang
  const [resetNotice, setResetNotice] = useState(false)
  const now = useNow()

  const stats = useMemo(() => {
    let seen = 0
    let mastered = 0
    let weak = 0
    let due = 0
    for (const fact of FACTS) {
      const progress = state.progress[fact.id]
      if (progress && progress.seen > 0) seen += 1
      if (isMastered(progress)) mastered += 1
      if (isWeak(progress)) weak += 1
      if (isDue(progress, now)) due += 1
    }
    return {
      seen,
      mastered,
      weak,
      due,
      reelsDone: state.completedReels.length,
      allSeen: seen === FACTS.length,
    }
  }, [now, state.completedReels, state.progress])

  const seenPercent = Math.round((stats.seen / FACTS.length) * 100)
  const radius = 52
  const circumference = 2 * Math.PI * radius

  const route = [
    {
      time: '0:00–1:05',
      en: 'Watch all reels with audio',
      bn: 'অডিওসহ সব রিল দেখুন',
      done: stats.allSeen,
      detail: `${stats.seen}/${FACTS.length}`,
    },
    {
      time: '1:05–1:25',
      en: 'Clear each quick quiz · fix mistakes',
      bn: 'প্রতিটি দ্রুত কুইজ দিন · ভুল ঠিক করুন',
      done: stats.allSeen && stats.weak === 0,
      detail: `${stats.weak} ${t(lang, 'filterWeak')}`,
    },
    {
      time: '1:25–1:40',
      en: 'Break — walk, water, no phone',
      bn: 'বিরতি — হাঁটুন, জল খান, ফোন থেকে দূরে থাকুন',
      done: stats.allSeen,
      detail: '',
    },
    {
      time: '1:40–2:20',
      en: 'Replay weak reels · audio-only walk',
      bn: 'দুর্বল রিল আবার দেখুন · হাঁটতে হাঁটতে অডিও শুনুন',
      done: stats.allSeen && stats.weak === 0,
      detail: `${state.missLoop.length} ${t(lang, 'missLoop')}`,
    },
    {
      time: '2:20–2:40',
      en: 'Library recall — hide answers, say them aloud',
      bn: 'লাইব্রেরি রিকল — উত্তর লুকিয়ে জোরে বলুন',
      done: stats.mastered >= Math.ceil(FACTS.length * 0.6),
      detail: `${stats.mastered}/${FACTS.length}`,
    },
    {
      time: '2:40–3:00',
      en: '20-Q Rapid Mock',
      bn: '২০ প্রশ্নের র‍্যাপিড মক',
      done: state.bestMock !== null,
      detail: scoreLabel(state.bestMock),
    },
    {
      time: '3:00–3:20',
      en: 'Weak Drill + Miss-Loop returns',
      bn: 'দুর্বল প্রশ্নের ড্রিল + মিস-লুপ',
      done: state.bestMock !== null && stats.weak === 0,
      detail: `${stats.weak} ${t(lang, 'filterWeak')}`,
    },
    {
      time: '3:20–4:00',
      en: 'Final weak-fact replay, then sleep',
      bn: 'শেষবার দুর্বল তথ্য দেখুন, তারপর ঘুমান',
      done: stats.mastered === FACTS.length,
      detail: `${stats.mastered}/${FACTS.length}`,
    },
  ]

  const firstPendingIndex = route.findIndex((step) => !step.done)

  const toggle = (key: 'autoplay' | 'audio' | 'sfx') => {
    updateSettings({ [key]: !state.settings[key] })
  }

  const confirmReset = () => {
    if (window.confirm(t(lang, 'resetConfirm'))) {
      resetProgress()
      setResetNotice(true)
      window.setTimeout(() => setResetNotice(false), 2500)
    }
  }

  const stopSpeech = speech.stop
  useEffect(() => {
    return () => stopSpeech()
  }, [stopSpeech])

  const activeVoices = TTS_VOICES[DEFAULT_TTS_PROVIDER]

  return (
    <section
      className={`screen sprint-screen${active ? '' : ' is-hidden'}`}
      aria-label={t(lang, 'sprintTitle')}
    >
      <div className="page-head">
        <div>
          <p className="eyebrow">{t(lang, 'appTagline')}</p>
          <h1>{t(lang, 'sprintTitle')}</h1>
        </div>
      </div>
      <p className="page-lede">{t(lang, 'sprintIntro')}</p>

      <div className="panel sprint-hero">
        <div className="ring-wrap" aria-label={`${seenPercent}%`}>
          <svg viewBox="0 0 120 120" className="ring" aria-hidden="true">
            <circle cx="60" cy="60" r={radius} className="ring-bg" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              className="ring-value"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - seenPercent / 100)}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="ring-label">
            <strong>{seenPercent}%</strong>
            <span>
              {stats.seen}/{FACTS.length}
            </span>
          </div>
        </div>
        <div className="sprint-hero-copy">
          <p className="eyebrow">{t(lang, 'statSeen')}</p>
          <h2>
            {stats.reelsDone}/{REELS.length} {t(lang, 'navReels')}
          </h2>
          <p className="muted">
            {stats.mastered} {t(lang, 'filterMastered')} · {stats.weak}{' '}
            {t(lang, 'filterWeak')} · {stats.due} {t(lang, 'filterDue')}
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={onContinueReels}
            >
              ▶ {t(lang, 'continueReels')}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onPracticeWeak}
              disabled={stats.weak === 0}
            >
              🔁 {t(lang, 'practiceWeak')}
              {stats.weak > 0 ? ` (${stats.weak})` : ''}
            </button>
          </div>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <strong>{stats.seen}</strong>
          <span>{t(lang, 'statSeen')}</span>
        </div>
        <div className="stat-card">
          <strong>{stats.mastered}</strong>
          <span>{t(lang, 'statMastered')}</span>
        </div>
        <div className="stat-card is-warn">
          <strong>{stats.weak}</strong>
          <span>{t(lang, 'statWeak')}</span>
        </div>
        <div className="stat-card">
          <strong>
            {stats.reelsDone}/{REELS.length}
          </strong>
          <span>{t(lang, 'statReels')}</span>
        </div>
        <div className="stat-card">
          <strong>{scoreLabel(state.bestMock)}</strong>
          <span>{t(lang, 'statMock')}</span>
        </div>
        <div className="stat-card is-accent">
          <strong>{state.missLoop.length}</strong>
          <span>{t(lang, 'statMissLoop')}</span>
        </div>
      </div>

      <div className="panel route-panel">
        <h2>{t(lang, 'routeTitle')}</h2>
        <ol className="route-list">
          {route.map((step, index) => (
            <li
              key={step.time}
              className={`route-step${step.done ? ' is-done' : ''}${
                index === firstPendingIndex ? ' is-now' : ''
              }`}
            >
              <span className="route-time">{step.time}</span>
              <span className="route-body">
                <span className="route-title">{step[lang]}</span>
                {step.detail && (
                  <span className="route-detail">{step.detail}</span>
                )}
              </span>
              <span className="route-mark" aria-hidden="true">
                {step.done ? '✓' : index === firstPendingIndex ? '●' : '○'}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>
            ↩ {t(lang, 'missLoopTitle')}{' '}
            <span className="count-dot">{state.missLoop.length}</span>
          </h2>
        </div>
        {state.missLoop.length === 0 ? (
          <p className="muted">{t(lang, 'missLoopEmpty')}</p>
        ) : (
          <div className="queue-list">
            {state.missLoop.map((entry) => {
              const dueReel = REEL_BY_ID[entry.dueReelId]
              const label =
                entry.kind === 'mcq'
                  ? QUIZ_BY_ID[entry.refId]?.q[lang]
                  : FACT_BY_ID[entry.refId]?.q[lang]
              return (
                <button
                  key={entry.key}
                  type="button"
                  className="queue-item"
                  onClick={() => onOpenReel(entry.dueReelId)}
                >
                  <span className="queue-icon" aria-hidden="true">
                    {entry.kind === 'mcq' ? '❓' : '🧠'}
                  </span>
                  <span className="queue-copy">
                    <strong>{label ?? entry.refId}</strong>
                    <small>
                      {t(lang, 'returnsInReel')}: {dueReel?.icon}{' '}
                      {dueReel?.title[lang] ?? entry.dueReelId} · ×
                      {entry.misses}
                    </small>
                  </span>
                  <span className="queue-go" aria-hidden="true">
                    →
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>{t(lang, 'weakListTitle')}</h2>
          {stats.weak > 0 && (
            <button
              type="button"
              className="chip-button"
              onClick={onPracticeWeak}
            >
              ▶ {t(lang, 'practiceWeak')}
            </button>
          )}
        </div>
        {stats.weak === 0 ? (
          <p className="muted">{t(lang, 'noWeakYet')}</p>
        ) : (
          <div className="queue-list">
            {FACTS.filter((fact) => isWeak(state.progress[fact.id]))
              .slice(0, 8)
              .map((fact) => (
                <div key={fact.id} className="queue-item is-static">
                  <span className="queue-icon" aria-hidden="true">
                    {fact.icon}
                  </span>
                  <span className="queue-copy">
                    <strong>{fact.q[lang]}</strong>
                    <small>{fact.a[lang]}</small>
                  </span>
                </div>
              ))}
            {stats.weak > 8 && (
              <p className="micro">+{stats.weak - 8} more</p>
            )}
          </div>
        )}
      </div>

      <div className="panel settings-panel">
        <h2>⚙️ {t(lang, 'settingsTitle')}</h2>

        <div className="setting-row">
          <div>
            <strong>{t(lang, 'language')}</strong>
          </div>
          <div className="segmented segmented-small">
            <button
              type="button"
              className={lang === 'en' ? 'is-active' : ''}
              onClick={() => updateSettings({ lang: 'en' })}
              aria-pressed={lang === 'en'}
            >
              English
            </button>
            <button
              type="button"
              className={lang === 'bn' ? 'is-active' : ''}
              onClick={() => updateSettings({ lang: 'bn' })}
              aria-pressed={lang === 'bn'}
            >
              বাংলা
            </button>
          </div>
        </div>

        <div className="setting-row is-column">
          <div>
            <strong>{t(lang, 'voiceLabel')}</strong>
            <p className="micro">{t(lang, 'browserTts')}</p>
          </div>
          <div className="voice-card">
            <div className="voice-row">
              <span className="voice-flag">EN</span>
              <span className="voice-name">{activeVoices.en.name}</span>
              <code>{activeVoices.en.model}</code>
            </div>
            <div className="voice-row">
              <span className="voice-flag is-bn">বাং</span>
              <span className="voice-name">{activeVoices.bn.name}</span>
              <code>{activeVoices.bn.model}</code>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() =>
              speech.speak(
                UI_SPEECH.sample[lang],
                lang,
                undefined,
                'ui/sample',
              )
            }
          >
            🔊 {t(lang, 'testVoice')}
          </button>
          <p className="micro">{t(lang, 'voiceHint')}</p>
          <p className="micro">{t(lang, 'audioFallbackNote')}</p>
        </div>

        <div className="setting-row">
          <div>
            <strong>{t(lang, 'speed')}</strong>
          </div>
          <div className="segmented segmented-small">
            {RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                className={
                  Math.abs(state.settings.rate - rate) < 0.01
                    ? 'is-active'
                    : ''
                }
                onClick={() => updateSettings({ rate })}
                aria-pressed={Math.abs(state.settings.rate - rate) < 0.01}
              >
                {rate}×
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong>{t(lang, 'autoplayLabel')}</strong>
            <p className="micro">
              {lang === 'en'
                ? 'Reveal + next fact + next reel run by themselves.'
                : 'উত্তর দেখানো, পরের তথ্য ও পরের রিল নিজে থেকেই চলবে।'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.settings.autoplay}
            aria-label={t(lang, 'autoplayLabel')}
            className={`switch${state.settings.autoplay ? ' is-on' : ''}`}
            onClick={() => toggle('autoplay')}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>{t(lang, 'audioLabel')}</strong>
            <p className="micro">{t(lang, 'browserTts')}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.settings.audio}
            aria-label={t(lang, 'audioLabel')}
            className={`switch${state.settings.audio ? ' is-on' : ''}`}
            onClick={() => toggle('audio')}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>{t(lang, 'sfxLabel')}</strong>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.settings.sfx}
            aria-label={t(lang, 'sfxLabel')}
            className={`switch${state.settings.sfx ? ' is-on' : ''}`}
            onClick={() => toggle('sfx')}
          >
            <span />
          </button>
        </div>

        <div className="settings-footer">
          <button
            type="button"
            className="btn btn-danger btn-block"
            onClick={confirmReset}
          >
            🗑 {t(lang, 'resetProgress')}
          </button>
          {resetNotice && (
            <p className="micro center" role="status">
              ✓ {t(lang, 'resetDone')}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
