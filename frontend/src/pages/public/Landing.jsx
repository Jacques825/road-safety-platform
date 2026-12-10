import {
  ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Globe2, HeartPulse, Languages, SignpostBig, Smartphone, Timer,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../i18n/I18nProvider'
import PlanComparison from './PlanComparison'

function Section({ id, eyebrow, title, intro, children, tinted = false }) {
  return (
    <section id={id} className={tinted ? 'bg-surface' : 'bg-white'}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          {eyebrow && <p className="text-sm font-semibold uppercase tracking-wide text-primary">{eyebrow}</p>}
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
          {intro && <p className="mt-3 text-lg text-ink-muted">{intro}</p>}
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}

export default function Landing() {
  const { t } = useI18n()
  const { user } = useAuth()
  const modules = [
    { icon: SignpostBig, key: 'signs' },
    { icon: BookOpen, key: 'rules' },
    { icon: ClipboardCheck, key: 'practice' },
    { icon: Timer, key: 'exams' },
  ]
  const benefits = [
    { icon: HeartPulse, key: 'lives' },
    { icon: CheckCircle2, key: 'confidence' },
    { icon: Languages, key: 'language' },
    { icon: Smartphone, key: 'phone' },
  ]
  const faqs = ['official', 'languages', 'free', 'licensed', 'law', 'phone']

  return (
    <>
      {/* Hero */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-2 lg:pt-20 lg:pb-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-green-900">
              <Globe2 className="size-4" aria-hidden="true" />{t('landing.hero.badge')}
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {t('landing.hero.title')}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-muted">{t('landing.hero.subtitle')}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to={user ? '/app' : '/register'} size="lg" iconRight={ArrowRight}>
                {user ? t('nav.my_learning') : t('landing.hero.cta_primary')}
              </Button>
              <Button to="/signs" size="lg" variant="secondary">{t('landing.hero.cta_secondary')}</Button>
            </div>
            <p className="mt-4 text-sm text-ink-muted">{t('landing.hero.note')}</p>
          </div>
          <HeroIllustration />
        </div>
      </section>

      <Section id="modules" eyebrow={t('landing.modules.eyebrow')} title={t('landing.modules.title')}
        intro={t('landing.modules.intro')} tinted>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map(({ icon: Icon, key }) => (
            <div key={key} className="rounded-2xl border border-border bg-white p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold">{t(`landing.modules.${key}.title`)}</h3>
              <p className="mt-1.5 text-sm text-ink-muted">{t(`landing.modules.${key}.text`)}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow={t('landing.benefits.eyebrow')} title={t('landing.benefits.title')}>
        <div className="grid gap-8 sm:grid-cols-2">
          {benefits.map(({ icon: Icon, key }) => (
            <div key={key} className="flex gap-4">
              <Icon className="size-6 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h3 className="font-semibold">{t(`landing.benefits.${key}.title`)}</h3>
                <p className="mt-1 text-ink-muted">{t(`landing.benefits.${key}.text`)}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow={t('landing.how.eyebrow')} title={t('landing.how.title')} tinted>
        <ol className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((step) => (
            <li key={step} className="rounded-2xl border border-border bg-white p-6">
              <span className="flex size-9 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">{step}</span>
              <h3 className="mt-4 font-semibold">{t(`landing.how.step${step}.title`)}</h3>
              <p className="mt-1.5 text-sm text-ink-muted">{t(`landing.how.step${step}.text`)}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="plans" eyebrow={t('landing.plans.eyebrow')} title={t('landing.plans.title')} intro={t('landing.plans.intro')}>
        <PlanComparison />
      </Section>

      <Section id="faq" eyebrow={t('landing.faq.eyebrow')} title={t('landing.faq.title')} tinted>
        <div className="divide-y divide-border rounded-2xl border border-border bg-white">
          {faqs.map((key) => (
            <details key={key} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {t(`landing.faq.${key}.q`)}
                <span className="text-xl text-primary transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-ink-muted">{t(`landing.faq.${key}.a`)}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="bg-primary">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">{t('landing.cta.title')}</h2>
            <p className="mt-2 text-green-100">{t('landing.cta.text')}</p>
          </div>
          <Button to={user ? '/app' : '/register'} size="lg" variant="accent" iconRight={ArrowRight}>
            {user ? t('nav.my_learning') : t('landing.hero.cta_primary')}
          </Button>
        </div>
      </section>
    </>
  )
}

/** Simple illustration: a phone showing a practice question. Pure SVG/HTML, no image download. */
function HeroIllustration() {
  const { t } = useI18n()
  return (
    <div className="relative mx-auto w-full max-w-sm" aria-hidden="true">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-primary-soft" />
      <div className="rounded-[2rem] border-8 border-ink bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>{t('landing.illustration.question')}</span><span className="font-semibold text-primary">7 / 10</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-slate-200"><div className="h-full w-2/3 rounded-full bg-primary" /></div>
        <div className="mt-5 flex justify-center">
          <svg viewBox="0 0 100 90" className="h-24">
            <path d="M50 6 94 84H6Z" fill="#fff" stroke="#b91c1c" strokeWidth="9" strokeLinejoin="round" />
            <circle cx="50" cy="46" r="7" fill="#0f172a" /><path d="M50 56v16" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
          </svg>
        </div>
        <p className="mt-4 font-semibold">{t('landing.illustration.prompt')}</p>
        <div className="mt-3 space-y-2 text-sm">
          <div className="rounded-xl border border-border p-3">{t('landing.illustration.a')}</div>
          <div className="flex items-center justify-between rounded-xl border-2 border-primary bg-primary-soft p-3 font-medium">
            {t('landing.illustration.b')}<CheckCircle2 className="size-4 text-primary" />
          </div>
          <div className="rounded-xl border border-border p-3">{t('landing.illustration.c')}</div>
        </div>
      </div>
    </div>
  )
}
