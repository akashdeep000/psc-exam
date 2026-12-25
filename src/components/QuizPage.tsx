import { useEffect, useMemo, useState } from 'react'
import { FACT_BY_ID, FACTS, MOCK_QUIZ } from '../data/gk'
import type { useSoundEffects } from '../hooks/useSoundEffects'
import type { useSpeech } from '../hooks/useSpeech'
import { t } from '../lib/copy'
import {
  OPTION_LETTERS,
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
import { isWeak } from '../lib/srs'
import type { Fact, Grade, SprintState } from '../types'

export type QuizMode = 'mock' | 'weak'

interface QuizPageProps {
  active: boolean
  mode: QuizMode
  onModeChange: (mode: QuizMode) => void
  state: SprintState
  grade: (factIds: string[], grade: Grade) => void
  recordMock: (score: number) => void
  speech: ReturnType<typeof useSpeech>
  sound: ReturnType<typeof useSoundEffects>
}

function scoreLabel(score: number): string {
  if (Number.isInteger(score)) return String(score)
  return score.toFixed(2).replace(/0$/, '')
}

export function QuizPage({
  active,
  mode,
  onModeChange,
  state,
  grade,
  recordMock,
  speech,
  sound,
}: QuizPageProps) {
  const { settings } = state
  const lang = settings.lang
  const { speak, stop } = speech
  const { playCorrect, playWrong, playReveal, playComplete } = sound

  // ------------------------- 20-Q mock -------------------------
  const [mockStarted, setMockStarted] = useState(false)
  const [mockIndex, setMockIndex] = useState(0)
  const [mockSelected, setMockSelected] = useState<number | null>(null)
  const [mockAnswers, setMockAnswers] = useState<Record<number, number>>({})
  const [mockDone, setMockDone] = useState(false)

  const mockQuestion = MOCK_QUIZ[mockIndex]
  const mockAnsweredCount = Object.keys(mockAnswers).length
  const mockCorrect = MOCK_QUIZ.reduce(
    (total, question, index) =>
      total + (mockAnswers[index] === question.ans ? 1 : 0),
    0,
  )
  const mockWrong = Math.max(0, mockAnsweredCount - mockCorrect)
  const mockScore = mockCorrect - mockWrong * 0.25

  useEffect(() => {
    if (
      !active ||
      mode !== 'mock' ||
      !mockStarted ||
      mockDone ||
      !mockQuestion
    ) {
      return
    }
    speak(
      quizPromptText(mockQuestion, lang),
      lang,
      undefined,
      quizPromptKey(mockQuestion.id),
    )
    return () => stop()
  }, [
    active,
    mode,
    mockStarted,
    mockDone,
    mockIndex,
    mockQuestion,
    lang,
    settings.audio,
    speak,
    stop,
  ])

  const startMock = () => {
    stop()
    setMockStarted(true)
    setMockIndex(0)
    setMockSelected(null)
    setMockAnswers({})
    setMockDone(false)
  }

  const answerMock = (optionIndex: number) => {
    if (mockSelected !== null || !mockQuestion) return
    const isCorrect = optionIndex === mockQuestion.ans
    setMockSelected(optionIndex)
    setMockAnswers((previous) => ({
      ...previous,
      [mockIndex]: optionIndex,
    }))
    const explain = () =>
      speak(
        quizExplanationText(mockQuestion, lang),
        lang,
        isCorrect
          ? undefined
          : () =>
              speak(
                UI_SPEECH.added_weak[lang],
                lang,
                undefined,
                'ui/added_weak',
              ),
        quizExplanationKey(mockQuestion.id),
      )

    if (isCorrect) {
      grade(mockQuestion.factIds, 'good')
      playCorrect()
      speak(UI_SPEECH.correct[lang], lang, explain, 'ui/correct')
    } else {
      grade(mockQuestion.factIds, 'again')
      playWrong()
      speak(UI_SPEECH.not_quite[lang], lang, explain, 'ui/not_quite')
    }
  }

  const nextMock = () => {
    stop()
    if (mockIndex < MOCK_QUIZ.length - 1) {
      setMockSelected(null)
      setMockIndex((index) => index + 1)
    } else {
      recordMock(mockScore)
      setMockDone(true)
      playComplete()
    }
  }

  // ------------------------- Weak drill -------------------------
  const weakFacts = useMemo<Fact[]>(() => {
    return FACTS.filter((fact) => isWeak(state.progress[fact.id])).sort(
      (a, b) => {
        const pa = state.progress[a.id]
        const pb = state.progress[b.id]
        return (
          (pa?.box ?? 0) - (pb?.box ?? 0) ||
          (pb?.wrong ?? 0) - (pa?.wrong ?? 0)
        )
      },
    )
  }, [state.progress])

  const [weakStarted, setWeakStarted] = useState(false)
  const [weakQueue, setWeakQueue] = useState<string[]>([])
  const [weakIndex, setWeakIndex] = useState(0)
  const [weakRevealed, setWeakRevealed] = useState(false)
  const [weakResult, setWeakResult] = useState<'correct' | 'wrong' | null>(
    null,
  )
  const [weakDone, setWeakDone] = useState(false)
  const [weakStats, setWeakStats] = useState({ correct: 0, wrong: 0 })

  const weakFactId = weakQueue[weakIndex]
  const weakFact = weakFactId ? FACT_BY_ID[weakFactId] : undefined

  useEffect(() => {
    if (
      !active ||
      mode !== 'weak' ||
      !weakStarted ||
      weakDone ||
      !weakFact
    ) {
      return
    }
    speak(
      factQuestionText(weakFact, lang),
      lang,
      undefined,
      factQuestionKey(weakFact.id),
    )
    return () => stop()
  }, [
    active,
    mode,
    weakStarted,
    weakDone,
    weakIndex,
    weakFact,
    weakFactId,
    lang,
    settings.audio,
    speak,
    stop,
  ])

  const startWeak = () => {
    const queue = weakFacts.map((fact) => fact.id)
    if (queue.length === 0) return
    stop()
    setWeakQueue(queue)
    setWeakIndex(0)
    setWeakRevealed(false)
    setWeakResult(null)
    setWeakStats({ correct: 0, wrong: 0 })
    setWeakDone(false)
    setWeakStarted(true)
  }

  const revealWeak = () => {
    if (!weakFact || weakRevealed) return
    setWeakRevealed(true)
    playReveal()
    speak(
      factAnswerText(weakFact, lang),
      lang,
      undefined,
      factAnswerKey(weakFact.id),
    )
  }

  const answerWeak = (result: 'correct' | 'wrong') => {
    if (!weakFact || !weakRevealed || weakResult !== null) return
    setWeakResult(result)
    if (result === 'correct') {
      grade([weakFact.id], 'good')
      setWeakStats((value) => ({
        ...value,
        correct: value.correct + 1,
      }))
      playCorrect()
      speak(UI_SPEECH.correct[lang], lang, undefined, 'ui/correct')
    } else {
      grade([weakFact.id], 'again')
      setWeakStats((value) => ({ ...value, wrong: value.wrong + 1 }))
      playWrong()
      speak(UI_SPEECH.added_weak[lang], lang, undefined, 'ui/added_weak')
    }
  }

  const nextWeak = () => {
    stop()
    if (weakIndex < weakQueue.length - 1) {
      setWeakIndex((index) => index + 1)
      setWeakRevealed(false)
      setWeakResult(null)
    } else {
      setWeakDone(true)
      playComplete()
    }
  }

  const wrongMockQuestions = MOCK_QUIZ.map((question, index) => ({
    question,
    index,
  })).filter(
    ({ question, index }) =>
      mockAnswers[index] !== undefined && mockAnswers[index] !== question.ans,
  )

  return (
    <section
      className={`screen quiz-screen${active ? '' : ' is-hidden'}`}
      aria-label="Quiz"
    >
      <div className="page-head">
        <div>
          <p className="eyebrow">{t(lang, 'appTagline')}</p>
          <h1>{t(lang, 'quizTitle')}</h1>
        </div>
      </div>

      <div className="segmented" role="tablist" aria-label={t(lang, 'navQuiz')}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'mock'}
          className={mode === 'mock' ? 'is-active' : ''}
          onClick={() => onModeChange('mock')}
        >
          🎯 {t(lang, 'mockTab')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'weak'}
          className={mode === 'weak' ? 'is-active' : ''}
          onClick={() => onModeChange('weak')}
        >
          🔁 {t(lang, 'weakTab')}
          {weakFacts.length > 0 && (
            <span className="count-dot">{weakFacts.length}</span>
          )}
        </button>
      </div>

      {mode === 'mock' ? (
        !mockStarted ? (
          <div className="panel mock-intro">
            <div className="orb orb-lg" aria-hidden="true">
              <span>🎯</span>
            </div>
            <h2>{t(lang, 'mockTab')}</h2>
            <p className="muted">{t(lang, 'mockIntro')}</p>
            {state.bestMock !== null && (
              <p className="best-line">
                {t(lang, 'best')}: <strong>{scoreLabel(state.bestMock)}</strong>
              </p>
            )}
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={startMock}
            >
              ▶ {t(lang, 'startMock')}
            </button>
          </div>
        ) : mockDone ? (
          <div className="panel mock-summary">
            <div className="orb orb-lg" aria-hidden="true">
              <span>🏁</span>
            </div>
            <h2>{t(lang, 'mockDone')}</h2>
            <div className="score-big">{scoreLabel(mockScore)}</div>
            <p className="muted">{t(lang, 'score')} · 20 Q</p>
            <div className="done-stats">
              <div className="done-stat is-good">
                <strong>{mockCorrect}</strong>
                <span>{t(lang, 'correctAnswers')}</span>
              </div>
              <div className="done-stat is-warn">
                <strong>{mockWrong}</strong>
                <span>{t(lang, 'wrongAnswers')}</span>
              </div>
              <div className="done-stat">
                <strong>
                  {state.bestMock === null
                    ? scoreLabel(mockScore)
                    : scoreLabel(Math.max(state.bestMock, mockScore))}
                </strong>
                <span>{t(lang, 'best')}</span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={startMock}
            >
              ↻ {t(lang, 'restartMock')}
            </button>

            <div className="review-block">
              <h3>
                {wrongMockQuestions.length > 0
                  ? t(lang, 'reviewMistakes')
                  : t(lang, 'noMistakes')}
              </h3>
              {wrongMockQuestions.map(({ question, index }) => (
                <article key={question.id} className="review-item">
                  <p className="review-q">
                    {index + 1}. {question.q[lang]}
                  </p>
                  <p className="review-a">
                    ✓ {question.opts[question.ans][lang]}
                  </p>
                  <p className="review-exp">{question.exp[lang]}</p>
                </article>
              ))}
            </div>
          </div>
        ) : mockQuestion ? (
          <div className="panel quiz-card">
            <div className="quiz-progress-row">
              <span>
                {t(lang, 'question')} {mockIndex + 1} / {MOCK_QUIZ.length}
              </span>
              <span className="live-score">
                {t(lang, 'score')}: {scoreLabel(mockScore)}
              </span>
            </div>
            <div className="progress-track progress-track-quiz">
              <span
                style={{
                  width: `${((mockIndex + (mockSelected !== null ? 1 : 0)) / MOCK_QUIZ.length) * 100}%`,
                }}
              />
            </div>
            <h2 className="quiz-question">{mockQuestion.q[lang]}</h2>
            <div className="quiz-options">
              {mockQuestion.opts.map((option, index) => {
                const isCorrect = index === mockQuestion.ans
                const isSelected = index === mockSelected
                const classes = ['quiz-option']
                if (mockSelected !== null && isCorrect) {
                  classes.push('is-correct')
                }
                if (
                  mockSelected !== null &&
                  isSelected &&
                  !isCorrect
                ) {
                  classes.push('is-wrong')
                }
                return (
                  <button
                    key={index}
                    type="button"
                    className={classes.join(' ')}
                    onClick={() => answerMock(index)}
                    disabled={mockSelected !== null}
                  >
                    <span className="opt-letter">
                      {OPTION_LETTERS[index]}
                    </span>
                    <span>{option[lang]}</span>
                    {mockSelected !== null && isCorrect && (
                      <span className="opt-mark">✓</span>
                    )}
                    {mockSelected !== null &&
                      isSelected &&
                      !isCorrect && (
                        <span className="opt-mark">✕</span>
                      )}
                  </button>
                )
              })}
            </div>
            {mockSelected !== null && (
              <div
                className={`feedback ${
                  mockSelected === mockQuestion.ans
                    ? 'is-correct'
                    : 'is-wrong'
                }`}
                role="status"
              >
                <strong>
                  {mockSelected === mockQuestion.ans
                    ? `✅ ${t(lang, 'correct')}`
                    : `❌ ${t(lang, 'notQuite')}`}
                </strong>
                <p>{mockQuestion.exp[lang]}</p>
                {mockSelected !== mockQuestion.ans && (
                  <p className="miss-note">
                    ↻ {t(lang, 'addedToWeak')}
                  </p>
                )}
              </div>
            )}
            {mockSelected !== null && (
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={nextMock}
              >
                {mockIndex < MOCK_QUIZ.length - 1
                  ? `${t(lang, 'nextQuestion')} →`
                  : `${t(lang, 'mockDone')} →`}
              </button>
            )}
          </div>
        ) : null
      ) : !weakStarted ? (
        weakFacts.length === 0 ? (
          <div className="panel empty-panel">
            <div className="orb orb-lg" aria-hidden="true">
              <span>💪</span>
            </div>
            <h2>{t(lang, 'weakEmptyTitle')}</h2>
            <p className="muted">{t(lang, 'weakEmptyBody')}</p>
          </div>
        ) : (
          <div className="panel mock-intro">
            <div className="orb orb-lg" aria-hidden="true">
              <span>🔁</span>
            </div>
            <h2>{t(lang, 'weakTab')}</h2>
            <p className="muted">
              {weakFacts.length} {t(lang, 'facts')} · {t(lang, 'quickRecall')}
            </p>
            <div className="weak-chips">
              {weakFacts.slice(0, 8).map((fact) => (
                <span key={fact.id} className="weak-chip">
                  {fact.icon} {fact.q[lang]}
                </span>
              ))}
              {weakFacts.length > 8 && (
                <span className="weak-chip">+{weakFacts.length - 8}</span>
              )}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={startWeak}
            >
              ▶ {t(lang, 'startWeak')}
            </button>
          </div>
        )
      ) : weakDone ? (
        <div className="panel mock-summary">
          <div className="orb orb-lg" aria-hidden="true">
            <span>💪</span>
          </div>
          <h2>{t(lang, 'weakDone')}</h2>
          <div className="done-stats">
            <div className="done-stat is-good">
              <strong>{weakStats.correct}</strong>
              <span>{t(lang, 'correctAnswers')}</span>
            </div>
            <div className="done-stat is-warn">
              <strong>{weakStats.wrong}</strong>
              <span>{t(lang, 'wrongAnswers')}</span>
            </div>
          </div>
          {weakFacts.length > 0 ? (
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={startWeak}
            >
              ↻ {t(lang, 'practiceRemaining')} ({weakFacts.length})
            </button>
          ) : (
            <p className="muted center">{t(lang, 'noMistakes')}</p>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => {
              setWeakStarted(false)
              setWeakDone(false)
            }}
          >
            {t(lang, 'close')}
          </button>
        </div>
      ) : weakFact ? (
        <div className="panel quiz-card">
          <div className="quiz-progress-row">
            <span>
              {t(lang, 'quickRecall')} · {weakIndex + 1} / {weakQueue.length}
            </span>
            <span className="live-score">
              {t(lang, 'correctCount')}: {weakStats.correct}
            </span>
          </div>
          <div className="progress-track progress-track-quiz">
            <span
              style={{
                width: `${((weakIndex + (weakResult ? 1 : 0)) / weakQueue.length) * 100}%`,
              }}
            />
          </div>
          <h2 className="quiz-question">{weakFact.q[lang]}</h2>
          {!weakRevealed ? (
            <div className="recall-prompt">
              <p className="micro center">{t(lang, 'recallHint')}</p>
              <button
                type="button"
                className="btn btn-soft btn-block"
                onClick={revealWeak}
              >
                👁 {t(lang, 'showAnswer')}
              </button>
            </div>
          ) : (
            <div className="answer-box" aria-live="polite">
              <span className="answer-label">{t(lang, 'answer')}</span>
              <p className="fact-answer">{weakFact.a[lang]}</p>
              <p className="fact-hook">{weakFact.hook[lang]}</p>
            </div>
          )}

          {weakRevealed && weakResult === null && (
            <div className="recall-grade">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => answerWeak('wrong')}
              >
                ❌ {t(lang, 'missedIt')}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => answerWeak('correct')}
              >
                ✅ {t(lang, 'gotIt')}
              </button>
            </div>
          )}

          {weakResult && (
            <>
              <div className={`feedback is-${weakResult}`} role="status">
                <strong>
                  {weakResult === 'correct'
                    ? `✅ ${t(lang, 'correct')}`
                    : `❌ ${t(lang, 'missedIt')}`}
                </strong>
                {weakResult === 'wrong' && (
                  <p className="miss-note">↻ {t(lang, 'addedToWeak')}</p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={nextWeak}
              >
                {weakIndex < weakQueue.length - 1
                  ? `${t(lang, 'continue')} →`
                  : `${t(lang, 'weakSummary')} →`}
              </button>
            </>
          )}
        </div>
      ) : null}
    </section>
  )
}
