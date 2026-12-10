import { Check, Sparkles } from 'lucide-react'
import Button from '../../components/ui/Button'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'

function formatRwf(amount, language) {
  return new Intl.NumberFormat(language === 'en' ? 'en-RW' : 'fr-RW').format(amount) + ' RWF'
}

/** Free vs Premium. Prices come from the server; nothing is shown until plans are configured. */
export default function PlanComparison({ ctaTo = '/register' }) {
  const { t, language } = useI18n()
  const { data } = useApi('/plans/')
  const plans = data?.plans ?? []
  const freeFeatures = t('plans.free.features').split('|')
  const premiumFeatures = t('plans.premium.features').split('|')

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-white p-7">
        <h3 className="text-lg font-semibold">{t('plans.free.name')}</h3>
        <p className="mt-1 text-3xl font-bold">0 RWF</p>
        <p className="mt-2 text-sm text-ink-muted">{t('plans.free.text')}</p>
        <ul className="mt-6 space-y-3 text-sm">
          {freeFeatures.map((feature) => (
            <li key={feature} className="flex gap-2"><Check className="size-5 shrink-0 text-primary" aria-hidden="true" />{feature}</li>
          ))}
        </ul>
        <Button to={ctaTo} variant="secondary" className="mt-7 w-full">{t('plans.free.cta')}</Button>
      </div>
      <div className="relative rounded-2xl border-2 border-primary bg-white p-7">
        <span className="absolute -top-3 left-7 inline-flex items-center gap-1 rounded-full bg-accent px-3 py-0.5 text-xs font-bold text-ink">
          <Sparkles className="size-3.5" aria-hidden="true" />Premium
        </span>
        <h3 className="text-lg font-semibold">{t('plans.premium.name')}</h3>
        {plans.length ? (
          <ul className="mt-2 space-y-1">
            {plans.map((plan) => (
              <li key={plan.code} className="flex items-baseline gap-2">
                <span className="text-3xl font-bold">{formatRwf(plan.price_rwf, language)}</span>
                <span className="text-sm text-ink-muted">/ {plan.name || t('plans.days', { days: plan.duration_days })}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-lg font-semibold text-ink-muted">{t('plans.premium.price_soon')}</p>
        )}
        <p className="mt-2 text-sm text-ink-muted">{t('plans.premium.text')}</p>
        <ul className="mt-6 space-y-3 text-sm">
          {premiumFeatures.map((feature) => (
            <li key={feature} className="flex gap-2"><Check className="size-5 shrink-0 text-primary" aria-hidden="true" />{feature}</li>
          ))}
        </ul>
        <Button to="/app/subscription" className="mt-7 w-full">{t('plans.premium.cta')}</Button>
      </div>
    </div>
  )
}
