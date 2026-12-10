import { ArrowLeft, ArrowRight, ImageOff, Lock, Search, SignpostBig } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ContentNotices, SourceCitations } from '../../components/ContentNotices'
import UpgradePrompt from '../../components/UpgradePrompt'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { CardSkeletons, EmptyState, ErrorState, Spinner } from '../../components/ui/Feedback'
import PageHeader from '../../components/ui/PageHeader'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'

function SignImage({ sign, className }) {
  if (!sign.image) {
    return (
      <div className={`flex items-center justify-center bg-surface text-slate-400 ${className}`}>
        <ImageOff className="size-8" aria-hidden="true" />
      </div>
    )
  }
  return <img src={sign.image} alt={sign.name} loading="lazy" className={`object-contain ${className}`} />
}

/** Sign library. Used in the learner area (/app/signs) and publicly (/signs). */
export function SignLibrary({ basePath = '/app/signs', publicView = false }) {
  const { t } = useI18n()
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const [search, setSearch] = useState(params.get('q') ?? '')
  const query = new URLSearchParams()
  if (category) query.set('category', category)
  if (params.get('q')) query.set('search', params.get('q'))
  const categories = useApi('/sign-categories/')
  const signs = useApi(`/signs/?${query}`)

  function choose(slug) {
    const next = new URLSearchParams(params)
    if (slug) next.set('category', slug)
    else next.delete('category')
    setParams(next, { replace: true })
  }

  function onSearch(event) {
    event.preventDefault()
    const next = new URLSearchParams(params)
    if (search.trim()) next.set('q', search.trim())
    else next.delete('q')
    setParams(next, { replace: true })
  }

  const tabClass = (active) => `shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
    active ? 'bg-ink text-white' : 'border border-border bg-white text-ink-muted hover:text-ink'}`

  return (
    <div className={publicView ? 'mx-auto max-w-6xl px-4 py-10 sm:px-6' : ''}>
      <PageHeader title={t('signs.title')} description={t('signs.subtitle')} />
      <form onSubmit={onSearch} className="relative mb-4 max-w-md" role="search">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
          placeholder={t('signs.search')} aria-label={t('signs.search')}
          className="w-full rounded-xl border border-border bg-white py-2.5 pr-4 pl-11 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none" />
      </form>
      {categories.data && (
        <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label={t('signs.categories')}>
          <button type="button" role="tab" aria-selected={!category} className={tabClass(!category)} onClick={() => choose('')}>
            {t('signs.all')}
          </button>
          {categories.data.map((c) => (
            <button key={c.slug} type="button" role="tab" aria-selected={category === c.slug}
              className={tabClass(category === c.slug)} onClick={() => choose(c.slug)}>
              {c.name} <span className="opacity-60">({c.sign_count})</span>
            </button>
          ))}
        </div>
      )}
      {signs.loading && <CardSkeletons count={6} />}
      {signs.error && <ErrorState error={signs.error} onRetry={signs.reload} />}
      {signs.data && !signs.data.length && (
        <EmptyState icon={SignpostBig} title={params.get('q') ? t('signs.no_results') : t('signs.empty_title')}>
          {params.get('q') ? t('signs.no_results_text') : t('signs.empty_text')}
        </EmptyState>
      )}
      {signs.data?.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {signs.data.map((sign) => (
            <li key={sign.code}>
              <Link to={`${basePath}/${encodeURIComponent(sign.code)}`}
                className="flex h-full flex-col rounded-2xl border border-border bg-white p-3 hover:border-primary">
                <SignImage sign={sign} className="aspect-square w-full rounded-xl" />
                <span className="mt-2 line-clamp-2 text-sm font-medium">{sign.name}</span>
                <span className="mt-auto flex items-center gap-1 pt-1 text-xs text-ink-muted">
                  {sign.code}
                  {sign.is_locked && <Lock className="ml-auto size-3.5 text-amber-600" aria-label="Premium" />}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function SignDetail({ basePath = '/app/signs', publicView = false }) {
  const { t } = useI18n()
  const { code } = useParams()
  const { data: sign, error, loading, reload } = useApi(`/signs/${encodeURIComponent(code)}/`)
  const wrapper = publicView ? 'mx-auto max-w-4xl px-4 py-10 sm:px-6' : 'mx-auto max-w-4xl'
  if (loading) return <Spinner />
  if (error?.code === 'premium_required') return <div className={wrapper}><UpgradePrompt /></div>
  if (error) return <div className={wrapper}><ErrorState error={error} onRetry={reload} /></div>

  return (
    <div className={wrapper}>
      <Link to={`${basePath}?category=${sign.category}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-ink-muted hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />{sign.category_name}
      </Link>
      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        <Card className="self-start"><SignImage sign={sign} className="aspect-square w-full rounded-xl" /></Card>
        <div className="space-y-5">
          <div>
            <Badge>{sign.code}</Badge>
            <h1 className="mt-2 text-3xl font-bold">{sign.name}</h1>
          </div>
          <ContentNotices item={sign} needsReview={sign.needs_review} />
          <section>
            <h2 className="font-semibold">{t('signs.meaning')}</h2>
            <p className="mt-1 text-lg text-slate-700">{sign.meaning}</p>
          </section>
          <section className="rounded-2xl border-l-4 border-primary bg-primary-soft/50 p-4">
            <h2 className="font-semibold">{t('signs.what_to_do')}</h2>
            <p className="mt-1 text-slate-700">{sign.driver_action}</p>
          </section>
          {sign.notes && <p className="text-sm text-ink-muted">{sign.notes}</p>}
          <SourceCitations references={sign.legal_references} />
          <div className="flex justify-between gap-2 pt-2">
            {sign.previous_code
              ? <Button to={`${basePath}/${encodeURIComponent(sign.previous_code)}`} variant="secondary" icon={ArrowLeft}>{t('common.previous')}</Button>
              : <span />}
            {sign.next_code && (
              <Button to={`${basePath}/${encodeURIComponent(sign.next_code)}`} variant="secondary" iconRight={ArrowRight}>
                {t('common.next')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
