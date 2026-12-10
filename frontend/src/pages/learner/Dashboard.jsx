import {
  ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, MailWarning, PlayCircle, Sparkles, Target, Timer, TrendingDown,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Alert, CardSkeletons, ErrorState } from '../../components/ui/Feedback'
import { ProgressBar, ProgressRing } from '../../components/ui/Progress'
import { useToast } from '../../components/ui/Toast'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'
import { formatDate } from '../../lib/format'
import { api } from '../../services/api'

function Stat({ icon: Icon, label, value, hint }) {
  return (
    <Card className="flex items-start gap-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm text-ink-muted">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {hint && <p className="text-xs text-ink-muted">{hint}</p>}
      </div>
    </Card>
  )
}

export function LessonLink({ lesson }) {
  const { t } = useI18n()
  return (
    <Link to={`/app/learn/${lesson.course_slug}/${lesson.slug}`}
      className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 hover:border-primary">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface">
        {lesson.progress === 'completed'
          ? <CheckCircle2 className="size-5 text-primary" aria-hidden="true" />
          : <BookOpen className="size-5 text-ink-muted" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{lesson.title}</span>
        <span className="block text-xs text-ink-muted">{t('learn.minutes', { n: lesson.estimated_minutes })}</span>
      </span>
      <ArrowRight className="size-4 text-ink-muted" aria-hidden="true" />
    </Link>
  )
}

function Muted({ children }) {
  return <p className="rounded-xl border border-dashed border-border bg-white p-4 text-sm text-ink-muted">{children}</p>
}

export default function Dashboard() {
  const { t, language } = useI18n()
  const { user } = useAuth()
  const location = useLocation()
  const toast = useToast()
  const { data, error, loading, reload } = useApi('/progress/summary/')
  const [resent, setResent] = useState(false)

  useEffect(() => {
    if (location.state?.welcome) toast(t('dashboard.welcome_toast'))
  }, [location.state, toast, t])

  async function resend() {
    await api.post('/auth/email/verify/resend/').catch(() => null)
    setResent(true)
  }

  const name = user?.first_name || ''
  const hour = new Date().getHours()
  const greeting = hour < 12 ? t('dashboard.morning', { name })
    : hour < 18 ? t('dashboard.afternoon', { name }) : t('dashboard.evening', { name })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{greeting}</h1>
        <p className="mt-1 text-ink-muted">
          {user?.track === 'licensed_driver' ? t('dashboard.sub_licensed') : t('dashboard.sub_beginner')}
        </p>
      </div>

      {user && !user.email_verified && (
        <Alert tone="info" title={t('dashboard.verify_title')}
          action={resent ? <span className="text-sm font-medium">{t('dashboard.verify_sent')}</span>
            : <Button size="sm" variant="secondary" icon={MailWarning} onClick={resend}>{t('dashboard.verify_resend')}</Button>}>
          {t('dashboard.verify_text', { email: user.email })}
        </Alert>
      )}

      {loading && <CardSkeletons count={3} />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <>
          <Card className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ProgressRing value={data.lessons.percent} label={t('dashboard.course_progress')}>
              <span>
                <span className="block text-xl font-bold">{data.lessons.percent}%</span>
                <span className="block text-[11px] text-ink-muted">{t('dashboard.done')}</span>
              </span>
            </ProgressRing>
            <div className="min-w-0 flex-1">
              {data.continue_lesson ? (
                <>
                  <p className="text-sm font-medium text-primary">
                    {data.continue_lesson.progress === 'in_progress' ? t('dashboard.continue_where') : t('dashboard.next_up')}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">{data.continue_lesson.title}</h2>
                  <p className="text-sm text-ink-muted">
                    {t('dashboard.lessons_done', { done: data.lessons.completed, total: data.lessons.total })}
                  </p>
                </>
              ) : data.lessons.total ? (
                <>
                  <h2 className="text-lg font-semibold">{t('dashboard.all_done_title')}</h2>
                  <p className="text-sm text-ink-muted">{t('dashboard.all_done_text')}</p>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-semibold">{t('dashboard.no_lessons_title')}</h2>
                  <p className="text-sm text-ink-muted">{t('dashboard.no_lessons_text')}</p>
                </>
              )}
            </div>
            {data.continue_lesson ? (
              <Button to={`/app/learn/${data.continue_lesson.course_slug}/${data.continue_lesson.slug}`} size="lg" icon={PlayCircle}>
                {data.continue_lesson.progress === 'in_progress' ? t('dashboard.continue') : t('dashboard.start')}
              </Button>
            ) : (
              <Button to="/app/practice" size="lg" variant="secondary" icon={ClipboardCheck}>{t('nav.practice')}</Button>
            )}
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            <Stat icon={BookOpen} label={t('dashboard.stat_lessons')} value={`${data.lessons.completed}/${data.lessons.total}`}
              hint={data.lessons.in_progress ? t('dashboard.in_progress_n', { n: data.lessons.in_progress }) : null} />
            <Stat icon={ClipboardCheck} label={t('dashboard.stat_practice')}
              value={data.practice.recent_average_percent != null ? `${data.practice.recent_average_percent}%` : '–'}
              hint={t('dashboard.quizzes_n', { n: data.practice.attempts })} />
            <Stat icon={Timer} label={t('dashboard.stat_exam')}
              value={data.exams.best_percent != null ? `${data.exams.best_percent}%` : '–'}
              hint={data.exams.last
                ? t('dashboard.last_exam', { date: formatDate(data.exams.last.submitted_at, language) })
                : t('dashboard.no_exam')} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section>
              <h2 className="mb-3 flex items-center gap-2 font-semibold">
                <Target className="size-5 text-primary" aria-hidden="true" />{t('dashboard.recommended')}
              </h2>
              {data.recommended_lessons.length ? (
                <div className="space-y-2">
                  {data.recommended_lessons.map((lesson) => <LessonLink key={lesson.id} lesson={lesson} />)}
                </div>
              ) : <Muted>{t('dashboard.no_recommendations')}</Muted>}
            </section>
            <section>
              <h2 className="mb-3 flex items-center gap-2 font-semibold">
                <TrendingDown className="size-5 text-accent" aria-hidden="true" />{t('dashboard.weak_topics')}
              </h2>
              {data.weak_topics.length ? (
                <Card className="space-y-4">
                  {data.weak_topics.map((topic) => (
                    <div key={topic.slug}>
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{topic.name}</span>
                        <span className="text-ink-muted">{topic.percent}%</span>
                      </div>
                      <ProgressBar value={topic.percent} tone="accent" className="mt-1.5" label={topic.name} />
                      <Link to={`/app/practice?topic=${topic.slug}`}
                        className="mt-1 inline-block text-xs font-medium text-primary hover:underline">
                        {t('dashboard.practise_topic')}
                      </Link>
                    </div>
                  ))}
                </Card>
              ) : <Muted>{t('dashboard.no_weak_topics')}</Muted>}
            </section>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="lg:col-span-2">
              <h2 className="mb-3 font-semibold">{t('dashboard.recent_activity')}</h2>
              {data.recent_activity.length ? (
                <Card padded={false} as="ul" className="divide-y divide-border">
                  {data.recent_activity.map((entry, index) => (
                    <li key={index} className="flex items-center gap-3 px-5 py-3 text-sm">
                      {entry.type === 'lesson_completed'
                        ? <CheckCircle2 className="size-5 text-primary" aria-hidden="true" />
                        : <ClipboardCheck className="size-5 text-sky-700" aria-hidden="true" />}
                      <span className="min-w-0 flex-1">
                        {entry.type === 'lesson_completed'
                          ? t('dashboard.activity_lesson', { title: entry.title })
                          : (
                            <Link to={`/app/attempts/${entry.attempt_id}/result`} className="hover:underline">
                              {t(entry.kind === 'mock_exam' ? 'dashboard.activity_exam' : 'dashboard.activity_quiz',
                                { percent: entry.percent })}
                            </Link>
                          )}
                      </span>
                      <span className="shrink-0 text-xs text-ink-muted">{formatDate(entry.at, language)}</span>
                    </li>
                  ))}
                </Card>
              ) : <Muted>{t('dashboard.no_activity')}</Muted>}
            </section>
            <section>
              <h2 className="mb-3 font-semibold">{t('nav.subscription')}</h2>
              <Card>
                {user?.is_premium ? (
                  <>
                    <Badge tone="amber" icon={Sparkles}>Premium</Badge>
                    <p className="mt-2 text-sm text-ink-muted">
                      {user.premium_until
                        ? t('dashboard.premium_until', { date: formatDate(user.premium_until, language) })
                        : t('dashboard.premium_staff')}
                    </p>
                  </>
                ) : (
                  <>
                    <Badge>{t('plans.free.name')}</Badge>
                    <p className="mt-2 text-sm text-ink-muted">{t('dashboard.free_text')}</p>
                    <Button to="/app/subscription" variant="accent" size="sm" className="mt-3">{t('premium.see_plans')}</Button>
                  </>
                )}
              </Card>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
