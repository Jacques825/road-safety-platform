import { AlertTriangle, CheckCircle2, Info, LoaderCircle, RefreshCw, XCircle } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import Button from './Button'

const ALERT_TONES = {
  info: ['bg-sky-50 border-sky-200 text-sky-950', Info],
  success: ['bg-primary-soft border-green-200 text-green-950', CheckCircle2],
  warning: ['bg-accent-soft border-amber-200 text-amber-950', AlertTriangle],
  error: ['bg-danger-soft border-red-200 text-red-950', XCircle],
}

export function Alert({ tone = 'info', title, children, action, className = '' }) {
  const [classes, Icon] = ALERT_TONES[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-xl border p-4 text-sm ${classes} ${className}`}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  )
}

export function Spinner({ label }) {
  const { t } = useI18n()
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-ink-muted" role="status">
      <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
      <span className="text-sm">{label ?? t('common.loading')}</span>
    </div>
  )
}

export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200 ${className}`} aria-hidden="true" />
}

export function CardSkeletons({ count = 3 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-3 rounded-2xl border border-border bg-white p-6">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ icon: Icon = Info, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-white px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface text-ink-muted">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-semibold">{title}</h3>
      {children && <p className="mt-1 max-w-md text-sm text-ink-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Turns an ApiError into a friendly, translated message. */
export function useErrorMessage() {
  const { t } = useI18n()
  return (error) => {
    if (!error) return null
    if (error.code === 'network') return t('errors.network')
    if (error.code && t(`errors.${error.code}`) !== `errors.${error.code}`) return t(`errors.${error.code}`)
    if (error.status === 404) return t('errors.not_found')
    if (error.status === 403) return t('errors.forbidden')
    if (error.status >= 500) return t('errors.server')
    return error.data?.detail ?? t('errors.generic')
  }
}

export function ErrorState({ error, onRetry }) {
  const { t } = useI18n()
  const message = useErrorMessage()(error)
  return (
    <Alert tone="error" title={t('errors.title')}
      action={onRetry && <Button size="sm" variant="secondary" icon={RefreshCw} onClick={onRetry}>{t('common.retry')}</Button>}>
      {message}
    </Alert>
  )
}
