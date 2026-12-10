import { AlertTriangle, BookOpen, CircleDollarSign, Gift, Languages, ShieldCheck, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Alert, CardSkeletons, ErrorState, useErrorMessage } from '../../components/ui/Feedback'
import { Field, Input, Select, Textarea } from '../../components/ui/Form'
import { Modal } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/Toast'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'
import { formatDate, formatDateTime, formatRwf } from '../../lib/format'
import { api } from '../../services/api'
import ResourceManager, { pickText } from './ResourceManager'

const ROLE_TONE = { admin: 'navy', instructor: 'blue', learner: 'neutral' }
const SUBSCRIPTION_TONE = { active: 'green', pending: 'blue', expired: 'neutral', cancelled: 'red' }
const PAYMENT_TONE = { succeeded: 'green', pending: 'blue', initiated: 'neutral', failed: 'red', refunded: 'amber' }

function Stat({ label, value, icon: Icon, hint }) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-muted">{label}</p>
        {Icon && <Icon className="size-5 text-ink-muted" aria-hidden="true" />}
      </div>
      <p className="mt-2 text-3xl font-bold">{value ?? '–'}</p>
      {hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </Card>
  )
}

/* ------------------------------------------------------------ Content overview */

export function Overview() {
  const { t } = useI18n()
  const { data, error, loading, reload } = useApi('/manage/overview/')
  const labels = { courses: 'manage.nav.courses', lessons: 'manage.nav.lessons', signs: 'manage.nav.signs', questions: 'manage.nav.questions',
    topics: 'manage.nav.topics', sign_categories: 'manage.sign_categories', assessments: 'manage.nav.assessments' }
  return (
    <>
      <PageHeader title={t('manage.nav.overview')} description={t('manage.overview_text')} />
      {loading && <CardSkeletons />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <div className="space-y-6">
          {(data.legal_sources_unverified > 0 || data.legal_references_unverified > 0) && (
            <Alert tone="warning" title={t('manage.legal_attention')}>
              {t('manage.legal_attention_text', { sources: data.legal_sources_unverified, refs: data.legal_references_unverified })}
            </Alert>
          )}
          <Card padded={false} className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-4 py-3">{t('manage.c.content')}</th><th className="px-4 py-3">{t('manage.c.total')}</th>
                  <th className="px-4 py-3">{t('manage.f.needs_review')}</th><th className="px-4 py-3">{t('manage.review.draft')}</th>
                  <th className="px-4 py-3">{t('manage.review.in_review')}</th><th className="px-4 py-3">{t('manage.review.approved')}</th>
                  <th className="px-4 py-3">{t('manage.c.missing_language')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {Object.entries(labels).map(([key, label]) => {
                  const row = data[key]
                  return (
                    <tr key={key}>
                      <td className="px-4 py-3 font-medium">{t(label)}</td><td className="px-4 py-3">{row.total}</td>
                      <td className="px-4 py-3">{row.needs_review ?? '–'}</td><td className="px-4 py-3">{row.translations_draft}</td>
                      <td className="px-4 py-3">{row.translations_in_review}</td><td className="px-4 py-3">{row.translations_approved}</td>
                      <td className="px-4 py-3">{row.missing_a_language > 0 ? <Badge tone="amber">{row.missing_a_language}</Badge> : 0}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
          <Card className="text-sm text-ink-muted"><p className="flex gap-2"><Languages className="size-4 shrink-0" />{t('manage.review_policy')}</p></Card>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------ Reports */

export function Reports() {
  const { t, language } = useI18n()
  const { data, error, loading, reload } = useApi('/manage/stats/')
  if (loading) return <CardSkeletons />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const max = Math.max(1, ...data.users.signups_by_day.map((d) => d.count))
  return (
    <>
      <PageHeader title={t('manage.nav.reports')} description={t('manage.reports_text')} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label={t('manage.r.users')} value={data.users.total} hint={t('manage.r.new_30', { n: data.users.new_last_30_days })} />
        <Stat icon={ShieldCheck} label={t('manage.r.active_7')} value={data.users.active_last_7_days} />
        <Stat icon={BookOpen} label={t('manage.r.lessons_completed')} value={data.learning.lessons_completed_last_30_days} hint={t('manage.r.last_30')} />
        <Stat icon={CircleDollarSign} label={t('manage.r.revenue')} value={formatRwf(data.revenue.payments_last_30_days_rwf)} hint={t('manage.r.last_30')} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">{t('manage.r.signups')}</h2>
          {data.users.signups_by_day.length ? (
            <div className="mt-4 flex h-40 items-end gap-1">
              {data.users.signups_by_day.map((d) => (
                <div key={d.day} className="flex-1 rounded-t bg-primary" style={{ height: `${(100 * d.count) / max}%` }}
                  title={`${formatDate(d.day, language)}: ${d.count}`} />
              ))}
            </div>
          ) : <p className="mt-3 text-sm text-ink-muted">{t('manage.r.no_signups')}</p>}
        </Card>
        <Card>
          <h2 className="font-semibold">{t('manage.r.learning')}</h2>
          <dl className="mt-3 divide-y divide-border text-sm">
            {[
              [t('manage.r.attempts'), data.learning.attempts_last_30_days],
              [t('manage.r.exams'), data.learning.mock_exams_last_30_days],
              [t('manage.r.pass_rate'), data.learning.mock_exam_pass_rate_percent != null ? `${data.learning.mock_exam_pass_rate_percent}%` : '–'],
              [t('manage.r.subscriptions'), data.revenue.active_subscriptions],
              [t('manage.r.published'), `${data.content.lessons_published} / ${data.content.signs_published} / ${data.content.questions_active}`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2"><dt className="text-ink-muted">{label}</dt><dd className="font-semibold">{value}</dd></div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-ink-muted">{t('manage.r.by_role', { roles: Object.entries(data.users.by_role).map(([r, n]) => `${r}: ${n}`).join(', ') })}</p>
        </Card>
      </div>
    </>
  )
}

/* ------------------------------------------------------------ Users */

export function UsersPage() {
  const { t, language } = useI18n()
  const { user: me } = useAuth()
  const config = useMemo(() => ({
    endpoint: '/manage/users/', title: t('manage.nav.users'), singular: t('manage.s.user'), canDelete: false,
    filters: [{ name: 'role', label: t('manage.f.role'), options: ['learner', 'instructor', 'admin'].map((r) => ({ value: r, label: t(`manage.roles.${r}`) })) }],
    columns: [
      { label: t('manage.c.name'), render: (r) => <><p className="font-medium">{[r.first_name, r.last_name].filter(Boolean).join(' ') || '–'}</p><p className="text-xs text-ink-muted">{r.email}</p></> },
      { label: t('manage.f.role'), render: (r) => <Badge tone={ROLE_TONE[r.role]}>{t(`manage.roles.${r.role}`)}</Badge> },
      { label: 'Premium', render: (r) => (r.is_premium ? <Badge tone="amber">Premium</Badge> : '–') },
      { label: t('manage.f.active'), render: (r) => (r.is_active ? t('common.yes') : <Badge tone="red">{t('manage.deactivated')}</Badge>) },
      { label: t('manage.c.joined'), render: (r) => formatDate(r.date_joined, language) },
    ],
    notice: t('manage.users_rule', { email: me?.email }),
    fields: [
      { name: 'first_name', label: t('auth.first_name') },
      { name: 'last_name', label: t('auth.last_name') },
      { name: 'role', type: 'select', label: t('manage.f.role'), options: ['learner', 'instructor', 'admin'].map((r) => ({ value: r, label: t(`manage.roles.${r}`) })) },
      { name: 'track', type: 'select', label: t('auth.track_question'), options: [{ value: 'beginner', label: t('auth.track_beginner') }, { value: 'licensed_driver', label: t('auth.track_licensed') }] },
      { name: 'is_active', type: 'checkbox', label: t('manage.f.account_active'), hint: t('manage.f.account_active_hint') },
    ],
  }), [t, language, me])
  return <ResourceManager config={{ ...config, readOnly: false }} />
}

/* ------------------------------------------------------------ Subscriptions and payments */

function UserPicker({ value, onChange }) {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const { data } = useApi(query.length >= 2 ? `/manage/user-lookup/?search=${encodeURIComponent(query)}` : null)
  return (
    <div className="space-y-2">
      <Field label={t('manage.s.user')} hint={t('manage.user_search_hint')}>
        {(p) => <Input {...p} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="email@example.com" />}
      </Field>
      {data?.length > 0 && (
        <ul className="max-h-40 overflow-y-auto rounded-xl border border-border">
          {data.map((u) => (
            <li key={u.id}>
              <button type="button" onClick={() => onChange(u)}
                className={`w-full px-3 py-2 text-left text-sm hover:bg-surface ${value?.id === u.id ? 'bg-primary-soft' : ''}`}>
                {u.email} {u.name && <span className="text-ink-muted">· {u.name}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {value && <p className="text-sm">{t('manage.selected')}: <strong>{value.email}</strong></p>}
    </div>
  )
}

function usePlans() {
  const { language } = useI18n()
  const { data } = useApi('/manage/plans/?page_size=100')
  return (data?.results ?? []).map((p) => ({ value: String(p.id), label: `${pickText(p.translations, 'name', language) || p.code} · ${formatRwf(p.price_rwf)}` }))
}

function ActionDialog({ title, open, onClose, onSubmit, children, submitLabel }) {
  const { t } = useI18n()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const toMessage = useErrorMessage()
  async function submit(event) {
    event.preventDefault()
    setSaving(true); setError(null)
    try {
      await onSubmit()
      onClose()
    } catch (err) {
      const fields = err.fieldErrors ?? {}
      setError(Object.keys(fields).length ? Object.entries(fields).map(([k, v]) => `${k}: ${[].concat(v).join(' ')}`).join(' · ') : toMessage(err))
    } finally {
      setSaving(false)
    }
  }
  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<><Button variant="secondary" onClick={onClose}>{t('common.cancel')}</Button>
        <Button type="submit" form="action-form" loading={saving}>{submitLabel}</Button></>}>
      <form id="action-form" onSubmit={submit} className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        {children}
      </form>
    </Modal>
  )
}

export function SubscriptionsPage() {
  const { t, language } = useI18n()
  const toast = useToast()
  const plans = usePlans()
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [plan, setPlan] = useState('')
  const [note, setNote] = useState('')
  const [version, setVersion] = useState(0)

  const config = useMemo(() => ({
    endpoint: '/manage/subscriptions/', title: t('manage.nav.subscriptions'), singular: t('manage.s.subscription'), readOnly: true,
    filters: [{ name: 'status', label: t('manage.f.status'), options: ['active', 'pending', 'expired', 'cancelled'].map((s) => ({ value: s, label: t(`manage.sub_status.${s}`) })) }],
    columns: [
      { label: t('manage.s.user'), render: (r) => r.user_email },
      { label: t('manage.s.plan'), render: (r) => r.plan_code },
      { label: t('manage.f.status'), render: (r) => <Badge tone={SUBSCRIPTION_TONE[r.status]}>{t(`manage.sub_status.${r.status}`)}</Badge> },
      { label: t('manage.c.period'), render: (r) => `${formatDate(r.starts_at, language)} → ${formatDate(r.ends_at, language)}` },
      { label: t('manage.c.granted_by'), render: (r) => r.granted_by_email ?? '–' },
    ],
    rowActions: (row, reload) => row.status === 'active' && (
      <Button size="sm" variant="ghost" onClick={async () => {
        await api.post(`/manage/subscriptions/${row.id}/cancel/`).catch(() => null)
        toast(t('manage.cancelled')); reload()
      }}>{t('common.cancel')}</Button>
    ),
  }), [t, language, toast])

  return (
    <>
      <div className="mb-4 flex justify-end"><Button icon={Gift} onClick={() => setOpen(true)}>{t('manage.grant')}</Button></div>
      <ResourceManager key={version} config={config} />
      <ActionDialog open={open} onClose={() => setOpen(false)} title={t('manage.grant')} submitLabel={t('manage.grant')}
        onSubmit={async () => {
          await api.post('/manage/subscriptions/grant/', { user: user?.id, plan: Number(plan), note })
          toast(t('manage.saved')); setVersion((v) => v + 1)
        }}>
        <p className="text-sm text-ink-muted">{t('manage.grant_text')}</p>
        <UserPicker value={user} onChange={setUser} />
        <Field label={t('manage.s.plan')}>{(p) => <Select {...p} value={plan} onChange={(e) => setPlan(e.target.value)} options={plans} placeholder="—" />}</Field>
        <Field label={t('manage.f.note')}>{(p) => <Textarea {...p} rows={2} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
      </ActionDialog>
    </>
  )
}

export function PaymentsPage() {
  const { t, language } = useI18n()
  const toast = useToast()
  const plans = usePlans()
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [form, setForm] = useState({ plan: '', amount_rwf: '', reference: '', payer_phone: '', note: '' })
  const [version, setVersion] = useState(0)
  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }))

  const config = useMemo(() => ({
    endpoint: '/manage/payments/', title: t('manage.nav.payments'), singular: t('manage.s.payment'), readOnly: true,
    description: t('manage.payments_text'),
    columns: [
      { label: t('manage.c.date'), render: (r) => formatDateTime(r.created_at, language) },
      { label: t('manage.s.user'), render: (r) => r.user_email },
      { label: t('manage.f.amount'), render: (r) => formatRwf(r.amount_rwf) },
      { label: t('manage.c.provider'), render: (r) => <><p>{r.provider}</p><p className="text-xs text-ink-muted">{r.provider_reference}</p></> },
      { label: t('manage.f.status'), render: (r) => <Badge tone={PAYMENT_TONE[r.status]}>{t(`subscription.status.${r.status}`)}</Badge> },
      { label: t('manage.c.recorded_by'), render: (r) => r.recorded_by_email ?? '–' },
    ],
  }), [t, language])

  return (
    <>
      <Alert tone="info" className="mb-4" title={t('manage.no_provider_title')}>{t('manage.no_provider_text')}</Alert>
      <div className="mb-4 flex justify-end"><Button icon={CircleDollarSign} onClick={() => setOpen(true)}>{t('manage.record_payment')}</Button></div>
      <ResourceManager key={version} config={config} />
      <ActionDialog open={open} onClose={() => setOpen(false)} title={t('manage.record_payment')} submitLabel={t('manage.record')}
        onSubmit={async () => {
          await api.post('/manage/payments/record-manual/', { user: user?.id, plan: Number(form.plan), amount_rwf: Number(form.amount_rwf),
            reference: form.reference, payer_phone: form.payer_phone, note: form.note })
          toast(t('manage.saved')); setVersion((v) => v + 1)
        }}>
        <Alert tone="warning"><span className="flex gap-2"><AlertTriangle className="size-4 shrink-0" />{t('manage.record_warning')}</span></Alert>
        <UserPicker value={user} onChange={setUser} />
        <Field label={t('manage.s.plan')}>{(p) => <Select {...p} value={form.plan} onChange={set('plan')} options={plans} placeholder="—" />}</Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('manage.f.amount')}>{(p) => <Input {...p} type="number" min="1" value={form.amount_rwf} onChange={set('amount_rwf')} />}</Field>
          <Field label={t('manage.f.receipt')}>{(p) => <Input {...p} value={form.reference} onChange={set('reference')} />}</Field>
        </div>
        <Field label={t('manage.f.phone')} hint={t('manage.f.phone_hint')}>{(p) => <Input {...p} value={form.payer_phone} onChange={set('payer_phone')} inputMode="tel" />}</Field>
        <Field label={t('manage.f.note')}>{(p) => <Textarea {...p} rows={2} value={form.note} onChange={set('note')} />}</Field>
      </ActionDialog>
    </>
  )
}

/* ------------------------------------------------------------ Audit log */

export function AuditLogPage() {
  const { t, language } = useI18n()
  const config = useMemo(() => ({
    endpoint: '/manage/audit-log/', title: t('manage.nav.audit'), singular: '', readOnly: true, description: t('manage.audit_text'),
    filters: [{ name: 'action', label: t('manage.c.action'), options: ['create', 'update', 'delete', 'role_change', 'subscription_grant', 'payment_recorded'].map((a) => ({ value: a, label: a })) }],
    columns: [
      { label: t('manage.c.date'), render: (r) => formatDateTime(r.created_at, language) },
      { label: t('manage.c.who'), render: (r) => r.actor_email ?? '–' },
      { label: t('manage.c.action'), render: (r) => <Badge>{r.action}</Badge> },
      { label: t('manage.c.what'), render: (r) => <><p>{r.target_repr}</p><p className="text-xs text-ink-muted">{r.target_type} #{r.target_id}</p></> },
      { label: 'IP', render: (r) => <span className="text-xs text-ink-muted">{r.ip_address ?? ''}</span> },
    ],
  }), [t, language])
  return <ResourceManager config={config} />
}
