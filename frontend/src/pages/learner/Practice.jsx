import { ClipboardCheck, History, Lock, Play, Shuffle, Timer } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ContentNotices } from '../../components/ContentNotices'
import UpgradePrompt from '../../components/UpgradePrompt'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Alert, CardSkeletons, EmptyState, ErrorState, Spinner } from '../../components/ui/Feedback'
import { Field, Select } from '../../components/ui/Form'
import PageHeader from '../../components/ui/PageHeader'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'
import { formatDate } from '../../lib/format'
import { useStartAttempt } from './useStartAttempt'

const FREE_MAX = 10

function StartError({ error }) {
  if (!error) return null
  if (error.code === 'premium_required' || error.code === 'daily_limit') return <UpgradePrompt compact message={error.message} />
  return <Alert tone="error">{error.message}</Alert>
}

function AttemptHistory({ kind }) {
  const { t, language } = useI18n()
  const { data } = useApi(`/attempts/?kind=${kind}&page_size=10`)
  const attempts = data?.results ?? []
  if (!attempts.length) return null
  return (
    <section className="mt-10">
      <h2 className="mb-3 flex items-center gap-2 font-semibold"><History className="size-5 text-ink-muted" aria-hidden="true" />{t('practice.history')}</h2>
      <Card padded={false} as="ul" className="divide-y divide-border">
        {attempts.map((attempt) => {
          const open = attempt.status === 'in_progress'
          const to = open ? (kind === 'mock_exam' ? `/app/exam/${attempt.id}` : `/app/practice/${attempt.id}`) : `/app/attempts/${attempt.id}/result`
          return (
            <li key={attempt.id}>
              <Link to={to} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-surface">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{attempt.title || t('practice.mixed')}</span>
                  <span className="text-xs text-ink-muted">{formatDate(attempt.started_at, language)}</span>
                </span>
                {open ? <Badge tone="blue">{t('practice.resume')}</Badge> : (
                  <span className="text-right">
                    <span className="block font-semibold">{attempt.percent}%</span>
                    {attempt.passed != null && (
                      <span className={`text-xs ${attempt.passed ? 'text-primary' : 'text-danger'}`}>
                        {attempt.passed ? t('result.reached') : t('result.not_reached')}</span>
                    )}
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </Card>
    </section>
  )
}

export function Practice() {
  const { t } = useI18n()
  const { user } = useAuth()
  const [params] = useSearchParams()
  const topics = useApi('/topics/')
  const quizzes = useApi('/assessments/?kind=practice')
  const [form, setForm] = useState({ topic: params.get('topic') ?? '', difficulty: '', question_count: '10' })
  const { start, starting, startError } = useStartAttempt()
  const premium = user?.is_premium
  const counts = [5, 10, 20, 30]

  function startCustom(event) {
    event.preventDefault()
    start({ topic: form.topic || null, difficulty: form.difficulty, question_count: Number(form.question_count) })
  }
  const set = (name) => (event) => setForm((f) => ({ ...f, [name]: event.target.value }))

  return (
    <>
      <PageHeader title={t('practice.title')} description={t('practice.subtitle')} />
      <div className="mb-4"><StartError error={startError} /></div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card as="form" onSubmit={startCustom} className="space-y-4 lg:col-span-2">
          <h2 className="flex items-center gap-2 font-semibold"><Shuffle className="size-5 text-primary" aria-hidden="true" />{t('practice.custom_title')}</h2>
          <Field label={t('practice.topic')}>
            {(p) => <Select {...p} value={form.topic} onChange={set('topic')} placeholder={t('practice.all_topics')}
              options={(topics.data ?? []).map((topic) => ({ value: topic.slug, label: topic.name }))} />}
          </Field>
          <Field label={t('practice.difficulty')}>
            {(p) => <Select {...p} value={form.difficulty} onChange={set('difficulty')} placeholder={t('practice.any_difficulty')}
              options={['easy', 'medium', 'hard'].map((d) => ({ value: d, label: t(`practice.${d}`) }))} />}
          </Field>
          <Field label={t('practice.count')} hint={!premium ? t('practice.free_limit', { n: FREE_MAX }) : null}>
            {(p) => <Select {...p} value={form.question_count} onChange={set('question_count')}
              options={counts.map((n) => ({ value: String(n), label: !premium && n > FREE_MAX ? `${n} 🔒 Premium` : String(n) }))} />}
          </Field>
          <Button type="submit" className="w-full" icon={Play} loading={starting}>{t('practice.start')}</Button>
          <p className="text-xs text-ink-muted">{t('practice.feedback_note')}</p>
        </Card>

        <section className="lg:col-span-3">
          <h2 className="mb-3 font-semibold">{t('practice.ready_made')}</h2>
          {quizzes.loading && <CardSkeletons count={2} />}
          {quizzes.error && <ErrorState error={quizzes.error} onRetry={quizzes.reload} />}
          {quizzes.data && !quizzes.data.length && <EmptyState icon={ClipboardCheck} title={t('practice.none')} />}
          <div className="space-y-3">
            {quizzes.data?.map((quiz) => (
              <Card key={quiz.slug} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{quiz.title}</h3>
                  <p className="text-sm text-ink-muted">{quiz.description}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {t('practice.questions_n', { n: quiz.question_count })}
                    {quiz.best_percent != null && ` · ${t('practice.best', { percent: quiz.best_percent })}`}
                  </p>
                </div>
                <Button variant={quiz.is_locked ? 'accent' : 'secondary'} icon={quiz.is_locked ? Lock : Play}
                  onClick={() => start({ assessment: quiz.slug })} disabled={starting}>
                  {quiz.is_locked ? 'Premium' : t('practice.start_short')}
                </Button>
              </Card>
            ))}
          </div>
        </section>
      </div>
      <AttemptHistory kind="practice" />
    </>
  )
}

export function Exams() {
  const { t } = useI18n()
  const { data, error, loading, reload } = useApi('/assessments/?kind=mock_exam')
  return (
    <>
      <PageHeader title={t('exams.title')} description={t('exams.subtitle')} />
      <Alert tone="warning" className="mb-6">{t('exams.not_official')}</Alert>
      {loading && <CardSkeletons count={2} />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && !data.length && <EmptyState icon={Timer} title={t('exams.none_title')}>{t('exams.none_text')}</EmptyState>}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map((exam) => (
          <Card key={exam.slug} className="flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold">{exam.title}</h2>
              {exam.is_premium && <Badge tone="amber" icon={exam.is_locked ? Lock : undefined}>Premium</Badge>}
            </div>
            <p className="mt-1 flex-1 text-sm text-ink-muted">{exam.description}</p>
            <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface p-3 text-center text-sm">
              <div><dt className="text-xs text-ink-muted">{t('exams.questions')}</dt><dd className="font-semibold">{exam.question_count}</dd></div>
              <div><dt className="text-xs text-ink-muted">{t('exams.time')}</dt>
                <dd className="font-semibold">{exam.time_limit_seconds ? t('exams.minutes', { n: Math.round(exam.time_limit_seconds / 60) }) : '–'}</dd></div>
              <div><dt className="text-xs text-ink-muted">{t('exams.target')}</dt><dd className="font-semibold">{exam.pass_mark_percent != null ? `${exam.pass_mark_percent}%` : '–'}</dd></div>
            </dl>
            {exam.best_percent != null && <p className="mt-3 text-sm text-ink-muted">{t('practice.best', { percent: exam.best_percent })}</p>}
            <Button to={`/app/exams/${exam.slug}`} className="mt-4" variant={exam.is_locked ? 'accent' : 'primary'}>
              {exam.is_locked ? t('premium.see_plans') : t('exams.open')}
            </Button>
          </Card>
        ))}
      </div>
      <AttemptHistory kind="mock_exam" />
    </>
  )
}

export function ExamStart() {
  const { t } = useI18n()
  const { slug } = useParams()
  const { data, error, loading, reload } = useApi('/assessments/?kind=mock_exam')
  const { start, starting, startError } = useStartAttempt()
  if (loading) return <Spinner />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const exam = data.find((e) => e.slug === slug)
  if (!exam) return <ErrorState error={{ status: 404 }} />
  if (exam.is_locked) return <UpgradePrompt />
  const minutes = exam.time_limit_seconds ? Math.round(exam.time_limit_seconds / 60) : null

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/app/exams" className="text-sm text-ink-muted hover:text-primary">{t('exams.title')}</Link>
      <h1 className="mt-2 text-3xl font-bold">{exam.title}</h1>
      <div className="mt-4"><ContentNotices item={exam} /></div>
      <Card className="mt-6 space-y-4">
        <h2 className="font-semibold">{t('exams.before_you_start')}</h2>
        <ul className="list-disc space-y-2 pl-5 text-slate-700">
          <li>{t('exams.rule_questions', { n: exam.question_count })}</li>
          {minutes && <li>{t('exams.rule_time', { n: minutes })}</li>}
          <li>{t('exams.rule_navigate')}</li>
          {exam.pass_mark_percent != null && <li>{t('exams.rule_target', { n: exam.pass_mark_percent })}</li>}
          <li>{t('exams.rule_review')}</li>
        </ul>
        {exam.instructions && <p className="whitespace-pre-line text-sm text-ink-muted">{exam.instructions}</p>}
        <Alert tone="warning">{t('exams.not_official')}</Alert>
        <StartError error={startError} />
        <Button size="lg" className="w-full" icon={Timer} loading={starting} onClick={() => start({ assessment: exam.slug })}>
          {t('exams.start')}
        </Button>
      </Card>
    </div>
  )
}
