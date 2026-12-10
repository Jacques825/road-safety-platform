import { BookOpenCheck, Info, Lightbulb, Scale, ShieldAlert } from 'lucide-react'
import { LANGUAGES, useI18n } from '../i18n/I18nProvider'
import Badge from './ui/Badge'

/** "Legal requirement" / "Safety advice" / "Practice" label. */
export function ContentKindBadge({ kind }) {
  const { t } = useI18n()
  if (kind === 'legal_requirement') return <Badge tone="navy" icon={Scale}>{t('content.kind.legal')}</Badge>
  if (kind === 'safety_advice') return <Badge tone="green" icon={Lightbulb}>{t('content.kind.advice')}</Badge>
  if (kind === 'practice') return <Badge tone="blue" icon={BookOpenCheck}>{t('content.kind.practice')}</Badge>
  return null
}

/** Explains when text is shown in another language or has not been reviewed yet. */
export function ContentNotices({ item, needsReview }) {
  const { t, language } = useI18n()
  if (!item) return null
  const notices = []
  if (item.is_fallback_language && item.language) {
    const shown = LANGUAGES.find((l) => l.code === item.language)?.label ?? item.language
    const wanted = LANGUAGES.find((l) => l.code === language)?.label
    notices.push(<p key="lang" className="flex gap-2"><Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {t('content.fallback', { shown, wanted })}</p>)
  }
  if ((item.review_status && item.review_status !== 'approved') || needsReview) {
    notices.push(<p key="review" className="flex gap-2"><ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {t('content.unreviewed')}</p>)
  }
  if (!notices.length) return null
  return <div className="space-y-2 rounded-xl border border-amber-200 bg-accent-soft p-3 text-sm text-amber-950">{notices}</div>
}

/** Source of a legal statement: title, provision, publication and verification dates. */
export function SourceCitations({ references }) {
  const { t } = useI18n()
  if (!references?.length) return null
  return (
    <section className="rounded-2xl border border-border bg-white p-5">
      <h2 className="flex items-center gap-2 font-semibold"><Scale className="size-5 text-primary" aria-hidden="true" />
        {t('content.sources')}</h2>
      <ul className="mt-3 space-y-3 text-sm">
        {references.map((ref) => (
          <li key={ref.id} className="border-l-2 border-border pl-3">
            <p className="font-medium">{ref.source_reference_number || ref.source_title}, {ref.provision}</p>
            <p className="text-ink-muted">
              {ref.source_published_on && t('content.published', { date: ref.source_published_on })}
              {ref.verified_on && ` · ${t('content.verified', { date: ref.verified_on })}`}
            </p>
            {!ref.is_verified && <p className="mt-1 text-amber-800">{t('content.not_verified')}</p>}
            {ref.source_url && (
              <a href={ref.source_url} target="_blank" rel="noopener noreferrer"
                className="mt-1 inline-block text-primary hover:underline">{t('content.open_source')}</a>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
