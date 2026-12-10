import { Lock, Sparkles } from 'lucide-react'
import { useI18n } from '../i18n/I18nProvider'
import Button from './ui/Button'

export default function UpgradePrompt({ compact = false, message }) {
  const { t } = useI18n()
  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-accent-soft p-3 text-sm text-amber-950">
        <Lock className="size-4" aria-hidden="true" />
        <span className="flex-1">{message ?? t('premium.locked_short')}</span>
        <Button to="/app/subscription" size="sm" variant="accent">{t('premium.see_plans')}</Button>
      </div>
    )
  }
  return (
    <div className="rounded-2xl border border-amber-200 bg-accent-soft p-6 text-center">
      <Sparkles className="mx-auto size-8 text-amber-600" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-semibold">{t('premium.locked_title')}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-amber-950">{message ?? t('premium.locked_body')}</p>
      <Button to="/app/subscription" variant="accent" className="mt-4">{t('premium.see_plans')}</Button>
    </div>
  )
}
