import { AlertTriangle } from 'lucide-react'
import { Alert } from '../../components/ui/Feedback'
import PageHeader from '../../components/ui/PageHeader'
import { useI18n } from '../../i18n/I18nProvider'
import PlanComparison from './PlanComparison'

function Prose({ paragraphs }) {
  return <div className="space-y-4 text-lg leading-relaxed text-slate-700">{paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
}

export function Pricing() {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <PageHeader title={t('landing.plans.title')} description={t('landing.plans.intro')} />
      <PlanComparison />
    </div>
  )
}

export function About() {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader title={t('about.title')} />
      <Prose paragraphs={t('about.body').split('|')} />
      <Alert tone="warning" title={t('about.disclaimer_title')} className="mt-8">{t('footer.disclaimer')}</Alert>
    </div>
  )
}

function DraftLegalPage({ titleKey, bodyKey }) {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader title={t(titleKey)} />
      <Alert tone="warning" className="mb-6"><span className="inline-flex gap-1"><AlertTriangle className="size-4" />{t('legal_pages.draft_notice')}</span></Alert>
      <Prose paragraphs={t(bodyKey).split('|')} />
    </div>
  )
}

export const Terms = () => <DraftLegalPage titleKey="footer.terms" bodyKey="legal_pages.terms" />
export const Privacy = () => <DraftLegalPage titleKey="footer.privacy" bodyKey="legal_pages.privacy" />

export function NotFound() {
  const { t } = useI18n()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-bold">{t('errors.page_missing_title')}</h1>
      <p className="mt-2 text-ink-muted">{t('errors.page_missing_text')}</p>
      <a href="/" className="mt-6 font-semibold text-primary hover:underline">{t('common.back_home')}</a>
    </div>
  )
}
