import { MailCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import Logo from '../../components/Logo'
import Button from '../../components/ui/Button'
import { Alert, Spinner, useErrorMessage } from '../../components/ui/Feedback'
import { Checkbox, Field, Input, Select } from '../../components/ui/Form'
import { useAuth } from '../../context/AuthContext'
import { LANGUAGES, useI18n } from '../../i18n/I18nProvider'
import { api } from '../../services/api'

function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-start justify-center bg-surface px-4 py-10 sm:items-center">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="mt-1.5 text-ink-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <p className="mt-6 text-center text-sm text-ink-muted">{footer}</p>}
      </div>
    </div>
  )
}

function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const toMessage = useErrorMessage()
  const bind = (name) => ({
    name, value: values[name] ?? '',
    onChange: (event) => setValues((v) => ({ ...v, [name]: event.target.type === 'checkbox' ? event.target.checked : event.target.value })),
  })
  async function submit(action) {
    setSubmitting(true); setErrors({}); setFormError(null)
    try {
      return await action(values)
    } catch (error) {
      const fields = error.fieldErrors ?? {}
      if (Object.keys(fields).length && !fields.non_field_errors) setErrors(fields)
      else setFormError(fields.non_field_errors?.join(' ') ?? toMessage(error))
      return undefined
    } finally {
      setSubmitting(false)
    }
  }
  return { values, errors, formError, submitting, bind, submit, setValues }
}

export function Login() {
  const { t } = useI18n()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const form = useForm({ email: '', password: '' })

  async function onSubmit(event) {
    event.preventDefault()
    const user = await form.submit((v) => login(v.email, v.password))
    if (user) navigate(location.state?.from ?? '/app', { replace: true })
  }

  return (
    <AuthCard title={t('auth.login_title')} subtitle={t('auth.login_subtitle')}
      footer={<>{t('auth.no_account')} <Link to="/register" className="font-semibold text-primary hover:underline">{t('auth.start_free')}</Link></>}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {form.formError && <Alert tone="error">{form.formError}</Alert>}
        <Field label={t('auth.email')} error={form.errors.email} required>
          {(p) => <Input {...p} {...form.bind('email')} type="email" autoComplete="email" inputMode="email" />}
        </Field>
        <Field label={t('auth.password')} error={form.errors.password} required>
          {(p) => <Input {...p} {...form.bind('password')} type="password" autoComplete="current-password" />}
        </Field>
        <div className="text-right text-sm">
          <Link to="/forgot-password" className="text-primary hover:underline">{t('auth.forgot')}</Link>
        </div>
        <Button type="submit" className="w-full" loading={form.submitting}>{t('auth.sign_in')}</Button>
      </form>
    </AuthCard>
  )
}

export function Register() {
  const { t, language } = useI18n()
  const { register } = useAuth()
  const navigate = useNavigate()
  const form = useForm({ first_name: '', last_name: '', email: '', password: '', track: 'beginner',
    preferred_language: language, accept: false })
  const [acceptError, setAcceptError] = useState(null)

  async function onSubmit(event) {
    event.preventDefault()
    if (!form.values.accept) { setAcceptError(t('auth.accept_required')); return }
    setAcceptError(null)
    const { accept, ...rest } = form.values
    const payload = { ...rest, accept_terms: accept }
    const user = await form.submit(() => register(payload))
    if (user) navigate('/app', { replace: true, state: { welcome: true } })
  }

  const tracks = [
    { value: 'beginner', title: t('auth.track_beginner'), text: t('auth.track_beginner_text') },
    { value: 'licensed_driver', title: t('auth.track_licensed'), text: t('auth.track_licensed_text') },
  ]

  return (
    <AuthCard title={t('auth.register_title')} subtitle={t('auth.register_subtitle')}
      footer={<>{t('auth.have_account')} <Link to="/login" className="font-semibold text-primary hover:underline">{t('auth.sign_in')}</Link></>}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {form.formError && <Alert tone="error">{form.formError}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('auth.first_name')} error={form.errors.first_name} required>
            {(p) => <Input {...p} {...form.bind('first_name')} autoComplete="given-name" />}
          </Field>
          <Field label={t('auth.last_name')} error={form.errors.last_name}>
            {(p) => <Input {...p} {...form.bind('last_name')} autoComplete="family-name" />}
          </Field>
        </div>
        <Field label={t('auth.email')} error={form.errors.email} required>
          {(p) => <Input {...p} {...form.bind('email')} type="email" autoComplete="email" inputMode="email" />}
        </Field>
        <Field label={t('auth.password')} hint={t('auth.password_hint')} error={form.errors.password} required>
          {(p) => <Input {...p} {...form.bind('password')} type="password" autoComplete="new-password" />}
        </Field>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t('auth.track_question')}</legend>
          <div className="grid gap-2">
            {tracks.map((track) => (
              <label key={track.value}
                className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${form.values.track === track.value ? 'border-primary bg-primary-soft' : 'border-border'}`}>
                <input type="radio" name="track" value={track.value} checked={form.values.track === track.value}
                  onChange={form.bind('track').onChange} className="mt-1 accent-primary" />
                <span><span className="block text-sm font-semibold">{track.title}</span>
                  <span className="block text-xs text-ink-muted">{track.text}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field label={t('auth.language')} error={form.errors.preferred_language}>
          {(p) => <Select {...p} {...form.bind('preferred_language')}
            options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))} />}
        </Field>
        <Checkbox checked={form.values.accept} onChange={form.bind('accept').onChange}
          label={<>{t('auth.accept_prefix')} <Link to="/terms" className="text-primary underline" target="_blank">{t('footer.terms')}</Link> &amp; <Link to="/privacy" className="text-primary underline" target="_blank">{t('footer.privacy')}</Link></>} />
        {acceptError && <p className="text-sm text-danger">{acceptError}</p>}
        <Button type="submit" className="w-full" loading={form.submitting}>{t('auth.create_account')}</Button>
      </form>
    </AuthCard>
  )
}

export function ForgotPassword() {
  const { t } = useI18n()
  const form = useForm({ email: '' })
  const [sent, setSent] = useState(false)

  async function onSubmit(event) {
    event.preventDefault()
    const result = await form.submit((v) => api.post('/auth/password/reset/', { email: v.email }))
    if (result) setSent(true)
  }

  return (
    <AuthCard title={t('auth.forgot_title')} subtitle={!sent && t('auth.forgot_subtitle')}
      footer={<Link to="/login" className="font-semibold text-primary hover:underline">{t('auth.back_to_login')}</Link>}>
      {sent ? (
        <Alert tone="success" title={t('auth.check_email')}>{t('auth.reset_sent')}</Alert>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {form.formError && <Alert tone="error">{form.formError}</Alert>}
          <Field label={t('auth.email')} error={form.errors.email} required>
            {(p) => <Input {...p} {...form.bind('email')} type="email" autoComplete="email" />}
          </Field>
          <Button type="submit" className="w-full" loading={form.submitting}>{t('auth.send_link')}</Button>
        </form>
      )}
    </AuthCard>
  )
}

export function ResetPassword() {
  const { t } = useI18n()
  const { uid, token } = useParams()
  const form = useForm({ new_password: '' })
  const [done, setDone] = useState(false)

  async function onSubmit(event) {
    event.preventDefault()
    const result = await form.submit((v) => api.post('/auth/password/reset/confirm/', { uid, token, new_password: v.new_password }))
    if (result) setDone(true)
  }

  return (
    <AuthCard title={t('auth.reset_title')}>
      {done ? (
        <div className="space-y-4">
          <Alert tone="success">{t('auth.reset_done')}</Alert>
          <Button to="/login" className="w-full">{t('auth.sign_in')}</Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {form.formError && <Alert tone="error">{form.formError}</Alert>}
          <Field label={t('auth.new_password')} hint={t('auth.password_hint')} error={form.errors.new_password} required>
            {(p) => <Input {...p} {...form.bind('new_password')} type="password" autoComplete="new-password" />}
          </Field>
          <Button type="submit" className="w-full" loading={form.submitting}>{t('auth.save_password')}</Button>
        </form>
      )}
    </AuthCard>
  )
}

export function VerifyEmail() {
  const { t } = useI18n()
  const { uid, token } = useParams()
  const { refresh, user } = useAuth()
  const [status, setStatus] = useState('loading')
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return // React StrictMode runs effects twice in development
    started.current = true
    api.post('/auth/email/verify/', { uid, token })
      .then(() => { setStatus('ok'); refresh().catch(() => null) })
      .catch(() => setStatus('error'))
  }, [uid, token, refresh])

  return (
    <AuthCard title={t('auth.verify_title')}>
      {status === 'loading' && <Spinner />}
      {status === 'ok' && (
        <div className="space-y-4 text-center">
          <MailCheck className="mx-auto size-12 text-primary" aria-hidden="true" />
          <p>{t('auth.verify_ok')}</p>
          <Button to={user ? '/app' : '/login'} className="w-full">{t('common.continue')}</Button>
        </div>
      )}
      {status === 'error' && (
        <div className="space-y-4">
          <Alert tone="error">{t('auth.verify_failed')}</Alert>
          <Button to={user ? '/app/profile' : '/login'} variant="secondary" className="w-full">{t('common.continue')}</Button>
        </div>
      )}
    </AuthCard>
  )
}
