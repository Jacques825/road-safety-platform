import { Languages } from 'lucide-react'
import { LANGUAGES, useI18n } from '../i18n/I18nProvider'

export default function LanguageSwitcher({ compact = false, className = '' }) {
  const { language, setLanguage, t } = useI18n()
  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{t('common.language')}</span>
      <Languages className="pointer-events-none absolute left-2.5 size-4 text-ink-muted" aria-hidden="true" />
      <select value={language} onChange={(event) => setLanguage(event.target.value)}
        className="h-9 appearance-none rounded-lg border border-border bg-white pl-8 pr-3 text-sm font-medium hover:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/30">
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>{compact ? lang.short : lang.label}</option>
        ))}
      </select>
    </label>
  )
}
