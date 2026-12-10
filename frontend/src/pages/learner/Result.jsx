import { CheckCircle2, MinusCircle, RotateCcw, XCircle } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Alert, ErrorState, Spinner } from '../../components/ui/Feedback'
import { ProgressRing } from '../../components/ui/Progress'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'
import { useStartAttempt } from './useStartAttempt'

function topicSummary(items) {
  const byTopic = {}
  for (const item of items) {
    if (!item.topic) continue
    const entry = byTopic[item.topic.slug] ??= { ...item.topic, correct: 0, total: 0 }
    entry.total += 1
    if (item.is_correct) entry.correct += 1
  }
  return Object.values(byTopic).sort((a, b) => a.correct / a.total - b.correct / b.total)
}

export default function Result() {
  const { t } = useI18n()
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const { data: attempt, error, loading, reload } = useApi(`/attempts/${attemptId}/`)
  const { start, starting, startError } = useStartAttempt()

  useEffect(() => {
    if (attempt?.status === 'in_progress') {
      navigate(attempt.kind === 'mock_exam' ? `/app/exam/${attempt.id}` : `/app/practice/${attempt.id}`, { replace: true })
    }
  }, [attempt, navigate])

  if (loading || attempt?.status === 'in_progress') return <Spinner />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const isExam = attempt.kind === 'mock_exam'
  const topics = topicSummary(attempt.items)
  const retryPayload = attempt.assessment ? { assessment: attempt.assessment.slug }
    : { topic: attempt.topic?.slug ?? null, question_count: attempt.question_count }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
        <ProgressRing value={attempt.percent} size={120} stroke={11}>
          <span><span className="block text-2xl font-bold">{attempt.percent}%</span>
            <span className="block text-xs text-ink-muted">{attempt.score}/{attempt.max_score}</span></span>
        </ProgressRing>
        <div className="flex-1">
          <p className="text-sm font-medium text-ink-muted">{attempt.assessment?.title ?? attempt.topic?.name ?? t('practice.mixed')}</p>
          <h1 className="mt-1 text-2xl font-bold">
            {attempt.passed === true ? t('result.title_reached') : attempt.passed === false ? t('result.title_not_reached') : t('result.title_done')}
          </h1>
          {attempt.pass_mark_percent != null && (
            <p className="mt-1 text-ink-muted">{t('result.target', { n: attempt.pass_mark_percent })}</p>
          )}
          {attempt.status === 'expired' && <p className="mt-1 text-sm text-amber-800">{t('result.expired')}</p>}
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            <Button icon={RotateCcw} loading={starting} onClick={() => start(retryPayload)}>{t('result.try_again')}</Button>
            <Button variant="secondary" to={isExam ? '/app/exams' : '/app/practice'}>{t('common.done')}</Button>
          </div>
          {startError && <p className="mt-2 text-sm text-danger">{startError.message}</p>}
        </div>
      </Card>
      {isExam && <Alert tone="warning">{t('exams.not_official')}</Alert>}

      {topics.length > 0 && (
        <Card>
          <h2 className="font-semibold">{t('result.by_topic')}</h2>
          <ul className="mt-3 divide-y divide-border">
            {topics.map((topic) => (
              <li key={topic.slug} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>{topic.name}</span>
                <span className="flex items-center gap-3">
                  <span className="font-semibold">{topic.correct}/{topic.total}</span>
                  {topic.correct < topic.total && (
                    <Link to={`/app/practice?topic=${topic.slug}`} className="text-primary hover:underline">{t('dashboard.practise_topic')}</Link>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <section>
        <h2 className="mb-3 font-semibold">{t('result.review')}</h2>
        <ol className="space-y-3">
          {attempt.items.map((item, index) => {
            const chosen = item.options.find((o) => o.id === item.selected_option)
            const correct = item.options.find((o) => o.id === item.correct_option)
            const Icon = item.selected_option == null ? MinusCircle : item.is_correct ? CheckCircle2 : XCircle
            const colour = item.selected_option == null ? 'text-ink-muted' : item.is_correct ? 'text-primary' : 'text-danger'
            return (
              <li key={item.position}>
                <Card>
                  <div className="flex gap-3">
                    <Icon className={`mt-0.5 size-5 shrink-0 ${colour}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-ink-muted">{t('runner.question_of', { n: index + 1, total: attempt.items.length })}</p>
                      {item.sign?.image && <img src={item.sign.image} alt={item.sign.name} className="my-2 h-20 object-contain" />}
                      <p className="font-medium">{item.prompt}</p>
                      <dl className="mt-3 space-y-1 text-sm">
                        <div className="flex gap-2"><dt className="text-ink-muted">{t('result.your_answer')}</dt>
                          <dd className={item.is_correct ? 'text-primary' : 'text-danger'}>{chosen?.text ?? t('result.no_answer')}</dd></div>
                        {!item.is_correct && <div className="flex gap-2"><dt className="text-ink-muted">{t('result.correct_answer')}</dt>
                          <dd className="font-medium text-primary">{correct?.text}</dd></div>}
                      </dl>
                      {item.explanation && <p className="mt-3 rounded-xl bg-surface p-3 text-sm text-slate-700">{item.explanation}</p>}
                    </div>
                  </div>
                </Card>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
