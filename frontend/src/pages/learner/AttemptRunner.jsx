import { ArrowLeft, ArrowRight, CheckCircle2, Flag, LoaderCircle, Send, Timer, X, XCircle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Button from '../../components/ui/Button'
import { Alert, ErrorState, Spinner, useErrorMessage } from '../../components/ui/Feedback'
import { ConfirmDialog } from '../../components/ui/Modal'
import { ProgressBar } from '../../components/ui/Progress'
import { useToast } from '../../components/ui/Toast'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'
import { formatDuration } from '../../lib/format'
import { api } from '../../services/api'

/**
 * Runs one attempt.
 * - Practice (feedback "immediate"): one question at a time, explanation after each answer.
 * - Mock exam ("after_submit"): free navigation, flags, countdown, submit at the end.
 * The server decides correctness and the deadline; this screen only displays them.
 */
export default function AttemptRunner() {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const { data: attempt, error, loading, reload, setData } = useApi(`/attempts/${attemptId}/`)

  useEffect(() => {
    if (attempt && attempt.status !== 'in_progress') navigate(`/app/attempts/${attempt.id}/result`, { replace: true })
  }, [attempt, navigate])

  if (loading) return <Spinner />
  if (error) return <div className="mx-auto max-w-2xl p-4"><ErrorState error={error} onRetry={reload} /></div>
  if (attempt.status !== 'in_progress') return <Spinner />
  return attempt.feedback_timing === 'immediate'
    ? <PracticeRunner attempt={attempt} setAttempt={setData} />
    : <ExamRunner attempt={attempt} setAttempt={setData} />
}

function replaceItem(attempt, item) {
  return { ...attempt, items: attempt.items.map((i) => (i.position === item.position ? { ...i, ...item } : i)) }
}

function QuestionView({ item, number, total, onSelect, disabled, reveal }) {
  const { t } = useI18n()
  return (
    <div>
      <p className="text-sm font-medium text-ink-muted">{t('runner.question_of', { n: number, total })}</p>
      {(item.sign?.image || item.image) && (
        <div className="mt-4 flex justify-center rounded-2xl bg-white p-4">
          <img src={item.sign?.image || item.image} alt={item.sign?.name || ''} className="max-h-48 object-contain" />
        </div>
      )}
      <h1 className="mt-4 text-xl font-semibold leading-snug sm:text-2xl">{item.prompt}</h1>
      <ul className="mt-5 space-y-3" role="radiogroup" aria-label={t('runner.answers')}>
        {item.options.map((option, index) => {
          const selected = item.selected_option === option.id
          let style = selected ? 'border-primary bg-primary-soft ring-2 ring-primary/30' : 'border-border bg-white hover:border-slate-400'
          let Icon = null
          if (reveal) {
            if (option.id === item.correct_option) { style = 'border-primary bg-primary-soft'; Icon = CheckCircle2 }
            else if (selected) { style = 'border-danger bg-danger-soft'; Icon = XCircle }
            else style = 'border-border bg-white opacity-70'
          }
          return (
            <li key={option.id}>
              <button type="button" role="radio" aria-checked={selected} disabled={disabled}
                onClick={() => onSelect(option.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left text-[16px] transition-colors disabled:cursor-default ${style}`}>
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${selected ? 'bg-primary text-white' : 'bg-surface text-ink-muted'}`}>
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="flex-1">{option.text}</span>
                {Icon && <Icon className={`size-6 ${Icon === CheckCircle2 ? 'text-primary' : 'text-danger'}`} aria-hidden="true" />}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Feedback({ item }) {
  const { t } = useI18n()
  const correct = item.is_correct
  return (
    <div className={`mt-5 rounded-2xl border p-5 ${correct ? 'border-green-200 bg-primary-soft' : 'border-red-200 bg-danger-soft'}`}
      role="status" aria-live="polite">
      <p className={`flex items-center gap-2 font-semibold ${correct ? 'text-green-900' : 'text-red-900'}`}>
        {correct ? <CheckCircle2 className="size-5" aria-hidden="true" /> : <XCircle className="size-5" aria-hidden="true" />}
        {correct ? t('runner.correct') : t('runner.incorrect')}
      </p>
      {item.explanation && <p className="mt-2 text-slate-800">{item.explanation}</p>}
    </div>
  )
}

function useSubmit(attempt) {
  const navigate = useNavigate()
  const toast = useToast()
  const toMessage = useErrorMessage()
  const [submitting, setSubmitting] = useState(false)
  const submit = useCallback(async () => {
    setSubmitting(true)
    try {
      await api.post(`/attempts/${attempt.id}/submit/`)
      navigate(`/app/attempts/${attempt.id}/result`, { replace: true })
    } catch (error) {
      toast(toMessage(error), 'error')
      setSubmitting(false)
    }
  }, [attempt.id, navigate, toast, toMessage])
  return { submit, submitting }
}

function PracticeRunner({ attempt, setAttempt }) {
  const { t } = useI18n()
  const toast = useToast()
  const toMessage = useErrorMessage()
  const firstOpen = attempt.items.findIndex((item) => item.selected_option == null)
  const [index, setIndex] = useState(firstOpen === -1 ? attempt.items.length - 1 : firstOpen)
  const [saving, setSaving] = useState(false)
  const { submit, submitting } = useSubmit(attempt)
  const item = attempt.items[index]
  const answered = item.selected_option != null
  const isLast = index === attempt.items.length - 1

  async function choose(optionId) {
    if (answered || saving) return
    setSaving(true)
    try {
      const result = await api.post(`/attempts/${attempt.id}/answer/`, { position: item.position, option: optionId })
      setAttempt((a) => replaceItem(a, result))
    } catch (error) {
      toast(toMessage(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  const done = attempt.items.filter((i) => i.selected_option != null).length
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/app/practice" className="rounded-lg p-1.5 text-ink-muted hover:bg-white" aria-label={t('runner.leave')}>
          <X className="size-5" /></Link>
        <ProgressBar value={(100 * done) / attempt.items.length} className="flex-1" label={t('runner.progress')} />
        <span className="text-sm font-medium text-ink-muted">{done}/{attempt.items.length}</span>
      </div>
      <QuestionView item={item} number={index + 1} total={attempt.items.length} onSelect={choose}
        disabled={answered || saving} reveal={answered} />
      {saving && <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted"><LoaderCircle className="size-4 animate-spin" />{t('runner.checking')}</p>}
      {answered && <Feedback item={item} />}
      <div className="mt-6 flex justify-end">
        {answered && (isLast
          ? <Button size="lg" icon={Send} loading={submitting} onClick={submit}>{t('runner.see_results')}</Button>
          : <Button size="lg" iconRight={ArrowRight} onClick={() => setIndex(index + 1)}>{t('runner.next')}</Button>)}
      </div>
    </div>
  )
}

function useCountdown(attempt, onExpire) {
  // Correct for a wrong device clock using the server's time.
  const offset = useMemo(() => new Date(attempt.server_time).getTime() - Date.now(), [attempt.server_time])
  const deadline = attempt.expires_at ? new Date(attempt.expires_at).getTime() : null
  const [remaining, setRemaining] = useState(() => (deadline ? (deadline - Date.now() - offset) / 1000 : null))
  const expired = useRef(false)

  useEffect(() => {
    if (!deadline) return undefined
    const timer = setInterval(() => {
      const seconds = (deadline - Date.now() - offset) / 1000
      setRemaining(seconds)
      if (seconds <= 0 && !expired.current) {
        expired.current = true
        onExpire()
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [deadline, offset, onExpire])
  return remaining
}

function ExamRunner({ attempt, setAttempt }) {
  const { t } = useI18n()
  const toast = useToast()
  const [index, setIndex] = useState(0)
  const [confirming, setConfirming] = useState(false)
  const [unsaved, setUnsaved] = useState(new Set())
  const { submit, submitting } = useSubmit(attempt)
  const remaining = useCountdown(attempt, submit)
  const item = attempt.items[index]
  const total = attempt.items.length
  const unanswered = attempt.items.filter((i) => i.selected_option == null).length
  const announced = useRef(new Set())

  // Polite screen-reader announcements at 5 and 1 minutes left.
  const [announcement, setAnnouncement] = useState('')
  useEffect(() => {
    for (const minutes of [5, 1]) {
      if (remaining != null && remaining <= minutes * 60 && !announced.current.has(minutes)) {
        announced.current.add(minutes)
        setAnnouncement(t('runner.minutes_left', { n: minutes }))
      }
    }
  }, [remaining, t])

  async function choose(optionId) {
    const position = item.position
    setAttempt((a) => replaceItem(a, { position, selected_option: optionId }))
    try {
      await api.post(`/attempts/${attempt.id}/answer/`, { position, option: optionId })
      setUnsaved((s) => { const next = new Set(s); next.delete(position); return next })
    } catch (error) {
      setUnsaved((s) => new Set(s).add(position))
      if (error.code === 'attempt_closed') submit()
      else toast(t('runner.not_saved'), 'error')
    }
  }

  async function toggleFlag() {
    const flagged = !item.flagged
    setAttempt((a) => replaceItem(a, { position: item.position, flagged }))
    api.post(`/attempts/${attempt.id}/flag/`, { position: item.position, flagged }).catch(() => null)
  }

  const low = remaining != null && remaining < 60
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
          <p className="min-w-0 truncate font-semibold">{attempt.assessment?.title}</p>
          {remaining != null && (
            <div className={`flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-lg font-bold ${low ? 'bg-danger-soft text-danger' : 'bg-surface'}`}
              aria-label={t('runner.time_left')}>
              <Timer className="size-5" aria-hidden="true" />{formatDuration(remaining)}
            </div>
          )}
          <Button size="sm" variant="secondary" icon={Send} onClick={() => setConfirming(true)}>{t('runner.submit')}</Button>
        </div>
        <p className="sr-only" aria-live="polite">{announcement}</p>
      </header>

      <div className="mx-auto grid w-full max-w-5xl flex-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_240px]">
        <main>
          <QuestionView item={item} number={index + 1} total={total} onSelect={choose} disabled={submitting} reveal={false} />
          {unsaved.has(item.position) && <Alert tone="warning" className="mt-4">{t('runner.not_saved')}</Alert>}
          <div className="mt-6 flex items-center justify-between gap-2">
            <Button variant="secondary" icon={ArrowLeft} disabled={index === 0} onClick={() => setIndex(index - 1)}>{t('common.previous')}</Button>
            <Button variant="ghost" icon={Flag} onClick={toggleFlag} aria-pressed={item.flagged}
              className={item.flagged ? 'text-amber-700' : ''}>{item.flagged ? t('runner.flagged') : t('runner.flag')}</Button>
            {index < total - 1
              ? <Button iconRight={ArrowRight} onClick={() => setIndex(index + 1)}>{t('common.next')}</Button>
              : <Button icon={Send} onClick={() => setConfirming(true)}>{t('runner.submit')}</Button>}
          </div>
        </main>
        <aside className="rounded-2xl border border-border bg-white p-4 lg:self-start">
          <p className="mb-3 text-sm font-medium">{t('runner.answered_n', { n: total - unanswered, total })}</p>
          <ol className="grid grid-cols-8 gap-2 sm:grid-cols-10 lg:grid-cols-5" aria-label={t('runner.navigator')}>
            {attempt.items.map((q, i) => (
              <li key={q.position}>
                <button type="button" onClick={() => setIndex(i)} aria-current={i === index ? 'step' : undefined}
                  aria-label={t('runner.go_to', { n: i + 1 })}
                  className={`relative flex aspect-square w-full items-center justify-center rounded-lg text-sm font-semibold ${
                    i === index ? 'ring-2 ring-ink ring-offset-1' : ''} ${
                    q.selected_option != null ? 'bg-primary text-white' : 'bg-surface text-ink-muted'}`}>
                  {i + 1}
                  {q.flagged && <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-accent" />}
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-4 space-y-1 text-xs text-ink-muted">
            <p className="flex items-center gap-2"><span className="size-3 rounded bg-primary" />{t('runner.legend_answered')}</p>
            <p className="flex items-center gap-2"><span className="size-3 rounded bg-surface ring-1 ring-border" />{t('runner.legend_open')}</p>
            <p className="flex items-center gap-2"><span className="size-3 rounded-full bg-accent" />{t('runner.legend_flagged')}</p>
          </div>
        </aside>
      </div>

      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} onConfirm={submit} loading={submitting}
        title={t('runner.confirm_title')} confirmLabel={t('runner.submit')}>
        {unanswered ? t('runner.confirm_unanswered', { n: unanswered }) : t('runner.confirm_all')}
      </ConfirmDialog>
    </div>
  )
}
