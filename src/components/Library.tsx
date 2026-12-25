import { useMemo, useState } from 'react'
import { CATEGORY_LABELS, FACTS, REELS } from '../data/gk'
import { useNow } from '../hooks/useNow'
import { t } from '../lib/copy'
import { isDue, isMastered, isWeak } from '../lib/srs'
import type { SprintState } from '../types'

type LibraryFilter = 'all' | 'weak' | 'due' | 'mastered'

interface LibraryProps {
  active: boolean
  state: SprintState
}

function statusFor(
  progress: SprintState['progress'][string] | undefined,
  now: number,
): { key: 'new' | 'seen' | 'weak' | 'due' | 'mastered'; label: string } {
  if (isMastered(progress)) return { key: 'mastered', label: 'Mastered' }
  if (isWeak(progress)) return { key: 'weak', label: 'Weak' }
  if (isDue(progress, now)) return { key: 'due', label: 'Due' }
  if (progress && progress.seen > 0) return { key: 'seen', label: 'Seen' }
  return { key: 'new', label: 'New' }
}

export function Library({ active, state }: LibraryProps) {
  const lang = state.settings.lang
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<LibraryFilter>('all')
  const [hideAnswers, setHideAnswers] = useState(false)
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set())
  const now = useNow()

  const reelForFact = useMemo(() => {
    const map = new Map<string, string>()
    for (const reel of REELS) {
      for (const factId of reel.factIds) {
        map.set(factId, reel.title[lang])
      }
    }
    return map
  }, [lang])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return FACTS.filter((fact) => {
      const progress = state.progress[fact.id]
      if (filter === 'weak' && !isWeak(progress)) return false
      if (filter === 'due' && !isDue(progress, now)) return false
      if (filter === 'mastered' && !isMastered(progress)) return false
      if (!query) return true
      const haystack = [
        fact.q.en,
        fact.q.bn,
        fact.a.en,
        fact.a.bn,
        fact.hook.en,
        fact.hook.bn,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [filter, now, search, state.progress])

  const counts = useMemo(() => {
    let weak = 0
    let due = 0
    let mastered = 0
    for (const fact of FACTS) {
      const progress = state.progress[fact.id]
      if (isWeak(progress)) weak += 1
      if (isDue(progress, now)) due += 1
      if (isMastered(progress)) mastered += 1
    }
    return { all: FACTS.length, weak, due, mastered }
  }, [now, state.progress])

  const reveal = (id: string) => {
    setRevealedIds((previous) => {
      const next = new Set(previous)
      next.add(id)
      return next
    })
  }

  const toggleHide = () => {
    setHideAnswers((value) => !value)
    setRevealedIds(new Set())
  }

  return (
    <section
      className={`screen library-screen${active ? '' : ' is-hidden'}`}
      aria-label={t(lang, 'libraryTitle')}
    >
      <div className="page-head">
        <div>
          <p className="eyebrow">
            {FACTS.length} {t(lang, 'totalFacts')}
          </p>
          <h1>{t(lang, 'libraryTitle')}</h1>
        </div>
        <button
          type="button"
          className={`chip-button${hideAnswers ? ' is-active' : ''}`}
          onClick={toggleHide}
          aria-pressed={hideAnswers}
        >
          {hideAnswers ? `👁 ${t(lang, 'showAnswers')}` : `🙈 ${t(lang, 'hideAnswers')}`}
        </button>
      </div>

      <div className="search-wrap">
        <span aria-hidden="true">🔎</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t(lang, 'searchPlaceholder')}
          aria-label={t(lang, 'searchPlaceholder')}
        />
        {search && (
          <button
            type="button"
            className="search-clear"
            onClick={() => setSearch('')}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <div className="filter-row">
        {(
          [
            ['all', t(lang, 'filterAll'), counts.all],
            ['weak', t(lang, 'filterWeak'), counts.weak],
            ['due', t(lang, 'filterDue'), counts.due],
            ['mastered', t(lang, 'filterMastered'), counts.mastered],
          ] as [LibraryFilter, string, number][]
        ).map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            className={`filter-chip${filter === key ? ' is-active' : ''}`}
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
          >
            {label} <span>{count}</span>
          </button>
        ))}
      </div>

      <div className="library-list">
        {filtered.length === 0 ? (
          <div className="panel empty-panel">
            <div className="orb orb-lg" aria-hidden="true">
              <span>🔍</span>
            </div>
            <p className="muted">{t(lang, 'noResults')}</p>
          </div>
        ) : (
          filtered.map((fact) => {
            const status = statusFor(state.progress[fact.id], now)
            const isHidden = hideAnswers && !revealedIds.has(fact.id)
            return (
              <article key={fact.id} className="fact-card">
                <div className="fact-card-top">
                  <span className="fact-icon" aria-hidden="true">
                    {fact.icon}
                  </span>
                  <div className="fact-meta">
                    <span className="chip chip-muted">
                      {CATEGORY_LABELS[fact.cat][lang]}
                    </span>
                    <span className={`status-pill is-${status.key}`}>
                      {status.key === 'new'
                        ? lang === 'bn'
                          ? 'নতুন'
                          : 'New'
                        : status.key === 'seen'
                          ? lang === 'bn'
                            ? 'দেখা হয়েছে'
                            : 'Seen'
                          : status.key === 'due'
                            ? t(lang, 'filterDue')
                            : status.key === 'weak'
                              ? t(lang, 'filterWeak')
                              : t(lang, 'filterMastered')}
                    </span>
                  </div>
                </div>
                <h2 className="fact-card-q">{fact.q[lang]}</h2>

                {isHidden ? (
                  <button
                    type="button"
                    className="reveal-bar"
                    onClick={() => reveal(fact.id)}
                  >
                    👁 {t(lang, 'tapToReveal')}
                  </button>
                ) : (
                  <div className="fact-card-answer">
                    <p className="fact-card-a">{fact.a[lang]}</p>
                    <p className="fact-card-hook">{fact.hook[lang]}</p>
                  </div>
                )}

                <p className="fact-card-reel">
                  {reelForFact.get(fact.id)}
                </p>
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}
