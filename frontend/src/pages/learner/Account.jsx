import { BarChart3, CheckCircle2, Lock, MailWarning, Receipt, Sparkles, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import UpgradePrompt from '../../components/UpgradePrompt'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Alert, CardSkeletons, ErrorState, useErrorMessage } from '../../components/ui/Feedback'
import { Field, Input, Select } from '../../components/ui/Form'
import PageHeader from '../../components/ui/PageHeader'
import { ProgressBar, ProgressRing } from '../../components/ui/Progress'
import { useToast } from '../../components/ui/Toast'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { LANGUAGES, useI18n } from '../../i18n/I18nProvider'
import { formatDate, formatRwf } from '../../lib/format'
import { api } from '../../services/api'
import PlanComparison from '../public/PlanComparison'
import { LessonLink } from './Dashboard'

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL

/* ------------------------------------------------------------ Progress */

function ScoreTrend({ points }) {
  const { t, language } = useI18n()
  if (!points?.length) return <p className="text-sm text-ink-muted">{t('progress.no_scores')}</p>
  return (
    <div>
      <div className="flex h-40 items-end gap-1.5" role="img" aria-label={t('progress.trend_label')}>
        {points.map((point) => (
          <div key={point.attempt_id} className="group relative flex h-full flex-1 flex-col justify-end">
            <div className={`rounded-t-md ${point.kind === 'mock_exam' ? 'bg-ink' : 'bg-primary'}`}
              style={{ height: `${Math.max(point.percent, 3)}%` }} />
            <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded bg-ink px-1.5 py-0.5 text-xs whitespace-nowrap text-white group-hover:block">
              {point.percent}% · {formatDate(point.submitted_at, language, { day: 'numeric', month: 'short' })}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-primary" />{t('progress.legend_practice')}</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-ink" />{t('progress.legend_exam')}</span>
      </div>
    </div>
  )
}

export function Progress() {
  const { t } = useI18n()
  const { data, error, loading, reload } = useApi('/progress/summary/')
  return (
    <>
      <PageHeader title={t('progress.title')} description={t('progress.subtitle')} />
      {loading && <CardSkeletons />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="flex items-center gap-4">
              <ProgressRing value={data.lessons.percent} size={72} stroke={7} />
              <div><p className="text-sm text-ink-muted">{t('progress.lessons')}</p>
                <p className="text-lg font-bold">{t('dashboard.lessons_done', { done: data.lessons.completed, total: data.lessons.total })}</p></div>
            </Card>
            <Card><p className="text-sm text-ink-muted">{t('dashboard.stat_practice')}</p>
              <p className="text-3xl font-bold">{data.practice.recent_average_percent ?? '–'}{data.practice.recent_average_percent != null && '%'}</p>
              <p className="text-xs text-ink-muted">{t('dashboard.quizzes_n', { n: data.practice.attempts })}</p></Card>
            <Card><p className="text-sm text-ink-muted">{t('dashboard.stat_exam')}</p>
              <p className="text-3xl font-bold">{data.exams.best_percent ?? '–'}{data.exams.best_percent != null && '%'}</p>
              <p className="text-xs text-ink-muted">{t('progress.exams_n', { n: data.exams.attempts })}</p></Card>
          </div>

          {data.analytics_locked ? (
            <UpgradePrompt message={t('progress.analytics_locked')} />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="mb-4 flex items-center gap-2 font-semibold"><TrendingUp className="size-5 text-primary" aria-hidden="true" />{t('progress.trend')}</h2>
                <ScoreTrend points={data.score_trend} />
              </Card>
              <Card>
                <h2 className="mb-4 flex items-center gap-2 font-semibold"><BarChart3 className="size-5 text-primary" aria-hidden="true" />{t('progress.by_topic')}</h2>
                {data.topic_breakdown?.length ? (
                  <ul className="space-y-3">
                    {data.topic_breakdown.map((topic) => (
                      <li key={topic.slug}>
                        <div className="flex justify-between text-sm"><span>{topic.name}</span>
                          <span className="text-ink-muted">{topic.correct}/{topic.answered} · {topic.percent}%</span></div>
                        <ProgressBar value={topic.percent} tone={topic.percent < 70 ? 'accent' : 'primary'} className="mt-1" label={topic.name} />
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-ink-muted">{t('progress.no_scores')}</p>}
              </Card>
            </div>
          )}

          <section>
            <h2 className="mb-3 font-semibold">{t('dashboard.recommended')}</h2>
            {data.recommended_lessons.length
              ? <div className="grid gap-2 md:grid-cols-2">{data.recommended_lessons.map((l) => <LessonLink key={l.id} lesson={l} />)}</div>
              : <p className="text-sm text-ink-muted">{t('dashboard.no_recommendations')}</p>}
          </section>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------ Profile */

export function Profile() {
  const { t } = useI18n()
  const { user, updateProfile } = useAuth()
  const toast = useToast()
  const toMessage = useErrorMessage()
  const [form, setForm] = useState({ first_name: user.first_name, last_name: user.last_name, track: user.track,
    preferred_language: user.preferred_language })
  const [saving, setSaving] = useState(false)
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '' })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [changing, setChanging] = useState(false)
  const [resent, setResent] = useState(false)

  const set = (name) => (event) => setForm((f) => ({ ...f, [name]: event.target.value }))

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    try {
      await updateProfile(form)
      toast(t('profile.saved'))
    } catch (error) {
      toast(toMessage(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function changePassword(event) {
    event.preventDefault()
    setChanging(true)
    setPasswordErrors({})
    try {
      await api.post('/auth/password/change/', passwords)
      setPasswords({ current_password: '', new_password: '' })
      toast(t('profile.password_changed'))
    } catch (error) {
      setPasswordErrors(error.fieldErrors ?? {})
      if (!Object.keys(error.fieldErrors ?? {}).length) toast(toMessage(error), 'error')
    } finally {
      setChanging(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title={t('profile.title')} />
      <div className="space-y-6">
        <Card as="form" onSubmit={save} className="space-y-4">
          <h2 className="font-semibold">{t('profile.details')}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('auth.first_name')}>{(p) => <Input {...p} value={form.first_name} onChange={set('first_name')} />}</Field>
            <Field label={t('auth.last_name')}>{(p) => <Input {...p} value={form.last_name} onChange={set('last_name')} />}</Field>
          </div>
          <Field label={t('auth.email')} hint={user.email_verified ? t('profile.email_verified') : t('profile.email_unverified')}>
            {(p) => <Input {...p} value={user.email} disabled />}
          </Field>
          {!user.email_verified && (resent
            ? <p className="text-sm text-primary">{t('dashboard.verify_sent')}</p>
            : <Button size="sm" variant="secondary" icon={MailWarning}
              onClick={() => api.post('/auth/email/verify/resend/').then(() => setResent(true)).catch(() => null)}>
              {t('dashboard.verify_resend')}</Button>)}
          <Field label={t('auth.track_question')}>
            {(p) => <Select {...p} value={form.track} onChange={set('track')}
              options={[{ value: 'beginner', label: t('auth.track_beginner') }, { value: 'licensed_driver', label: t('auth.track_licensed') }]} />}
          </Field>
          <Field label={t('auth.language')}>
            {(p) => <Select {...p} value={form.preferred_language} onChange={set('preferred_language')}
              options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))} />}
          </Field>
          <Button type="submit" loading={saving}>{t('common.save')}</Button>
        </Card>

        <Card as="form" onSubmit={changePassword} className="space-y-4">
          <h2 className="font-semibold">{t('profile.change_password')}</h2>
          <Field label={t('profile.current_password')} error={passwordErrors.current_password}>
            {(p) => <Input {...p} type="password" autoComplete="current-password" value={passwords.current_password}
              onChange={(e) => setPasswords((v) => ({ ...v, current_password: e.target.value }))} />}
          </Field>
          <Field label={t('auth.new_password')} hint={t('auth.password_hint')} error={passwordErrors.new_password}>
            {(p) => <Input {...p} type="password" autoComplete="new-password" value={passwords.new_password}
              onChange={(e) => setPasswords((v) => ({ ...v, new_password: e.target.value }))} />}
          </Field>
          <Button type="submit" variant="secondary" loading={changing}>{t('profile.update_password')}</Button>
        </Card>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ Subscription */

export function Subscription() {
  const { t, language } = useI18n()
  const { data, error, loading, reload } = useApi('/subscription/')
  const toMessage = useErrorMessage()
  const [checkoutMessage, setCheckoutMessage] = useState(null)

  async function upgrade() {
    try {
      await api.post('/payments/checkout/', {})
    } catch (err) {
      setCheckoutMessage(toMessage(err))
    }
  }

  if (loading) return <CardSkeletons count={2} />
  if (error) return <ErrorState error={error} onRetry={reload} />

  return (
    <div className="space-y-6">
      <PageHeader title={t('subscription.title')} />
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {data.is_premium ? <Sparkles className="size-8 text-amber-500" aria-hidden="true" /> : <Lock className="size-8 text-ink-muted" aria-hidden="true" />}
        <div className="flex-1">
          <p className="text-sm text-ink-muted">{t('subscription.current')}</p>
          <p className="text-xl font-bold">{data.is_premium ? 'Premium' : t('plans.free.name')}</p>
          {data.current && <p className="text-sm text-ink-muted">{t('dashboard.premium_until', { date: formatDate(data.current.ends_at, language) })}</p>}
          {data.premium_via_role && <p className="text-sm text-ink-muted">{t('dashboard.premium_staff')}</p>}
        </div>
        {data.is_premium && <Badge tone="green" icon={CheckCircle2}>{t('subscription.active')}</Badge>}
      </Card>

      {!data.is_premium && (
        <section>
          <PlanComparison />
          <div className="mt-4">
            <Button variant="accent" size="lg" onClick={upgrade}>{t('subscription.upgrade')}</Button>
            {checkoutMessage && (
              <Alert tone="info" className="mt-4">
                {checkoutMessage}{CONTACT_EMAIL && <> <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></>}
              </Alert>
            )}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-semibold"><Receipt className="size-5 text-ink-muted" aria-hidden="true" />{t('subscription.payments')}</h2>
        {data.payments.length ? (
          <Card padded={false} as="ul" className="divide-y divide-border">
            {data.payments.map((payment) => (
              <li key={payment.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span>{formatDate(payment.created_at, language)}</span>
                <span className="font-semibold">{formatRwf(payment.amount_rwf)}</span>
                <Badge tone={payment.status === 'succeeded' ? 'green' : 'neutral'}>{t(`subscription.status.${payment.status}`)}</Badge>
              </li>
            ))}
          </Card>
        ) : <p className="text-sm text-ink-muted">{t('subscription.no_payments')}</p>}
      </section>
    </div>
  )
}
