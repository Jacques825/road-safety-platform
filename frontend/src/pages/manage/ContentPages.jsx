import { useMemo } from 'react'
import { ContentKindBadge } from '../../components/ContentNotices'
import Badge from '../../components/ui/Badge'
import { useI18n } from '../../i18n/I18nProvider'
import { formatDate, formatRwf } from '../../lib/format'
import ResourceManager, { TranslationDots, pickText } from './ResourceManager'

const SOURCES = {
  courses: { endpoint: '/manage/courses/?page_size=100', label: (r, l) => pickText(r.translations, 'title', l) || r.slug },
  topics: { endpoint: '/manage/topics/?page_size=100', label: (r, l) => pickText(r.translations, 'name', l) || r.slug },
  signCategories: { endpoint: '/manage/sign-categories/?page_size=100', label: (r, l) => pickText(r.translations, 'name', l) || r.slug },
  signs: { endpoint: '/manage/signs/?page_size=100', label: (r, l) => `${r.code} – ${pickText(r.translations, 'name', l)}` },
  lessons: { endpoint: '/manage/lessons/?page_size=100', label: (r, l) => pickText(r.translations, 'title', l) || r.slug },
  legalReferences: { endpoint: '/manage/legal-references/?page_size=100', label: (r) => `${r.source_label}, ${r.provision}${r.is_verified ? ' ✓' : ''}` },
  legalSources: { endpoint: '/manage/legal-sources/?page_size=100', label: (r) => r.reference_number || r.title },
}

const LEGAL_TONE = { in_force: 'green', amended: 'blue', repealed: 'red', unverified: 'amber' }

function useCommon() {
  const { t, language } = useI18n()
  return useMemo(() => {
    const yesNo = (value) => (value ? <Badge tone="green">{t('common.yes')}</Badge> : <Badge>{t('common.no')}</Badge>)
    const kinds = [
      { value: 'legal_requirement', label: t('content.kind.legal') },
      { value: 'safety_advice', label: t('content.kind.advice') },
      { value: 'practice', label: t('content.kind.practice') },
    ]
    const publishFields = [
      { name: 'is_published', type: 'checkbox', label: t('manage.f.published'), hint: t('manage.f.published_hint') },
      { name: 'is_premium', type: 'checkbox', label: t('manage.f.premium') },
    ]
    const reviewField = { name: 'needs_review', type: 'checkbox', label: t('manage.f.needs_review'), hint: t('manage.f.needs_review_hint'), default: true }
    const difficulties = ['easy', 'medium', 'hard'].map((d) => ({ value: d, label: t(`practice.${d}`) }))
    const legalStatuses = ['unverified', 'in_force', 'amended', 'repealed'].map((v) => ({ value: v, label: t(`manage.legal_status.${v}`) }))
    return { t, language, yesNo, kinds, publishFields, reviewField, difficulties, legalStatuses }
  }, [t, language])
}

export function CoursesPage() {
  const { t, language, yesNo, publishFields } = useCommon()
  const config = useMemo(() => ({
    endpoint: '/manage/courses/', title: t('manage.nav.courses'), singular: t('manage.s.course'),
    columns: [
      { label: t('manage.c.title'), render: (r) => <><p className="font-medium">{pickText(r.translations, 'title', language) || r.slug}</p><p className="text-xs text-ink-muted">{r.slug}</p></> },
      { label: t('manage.c.lessons'), render: (r) => r.lesson_count },
      { label: t('manage.f.published'), render: (r) => yesNo(r.is_published) },
      { label: t('manage.c.languages'), render: (r) => <TranslationDots translations={r.translations} /> },
    ],
    fields: [
      { name: 'slug', label: t('manage.f.slug'), hint: t('manage.f.slug_hint'), required: true },
      { name: 'audience', type: 'select', label: t('manage.f.audience'), default: 'all', options: [
        { value: 'all', label: t('manage.f.audience_all') }, { value: 'beginner', label: t('auth.track_beginner') },
        { value: 'licensed_driver', label: t('auth.track_licensed') }] },
      { name: 'position', type: 'number', label: t('manage.f.position'), default: 0 },
      ...publishFields,
    ],
    translationFields: [{ name: 'title', label: t('manage.c.title') }, { name: 'summary', label: t('manage.f.summary'), type: 'textarea', rows: 3 }],
    image: { field: 'cover_image', label: t('manage.f.cover') },
  }), [t, language, yesNo, publishFields])
  return <ResourceManager config={config} />
}

export function LessonsPage() {
  const { t, language, yesNo, kinds, publishFields, reviewField } = useCommon()
  const config = useMemo(() => ({
    endpoint: '/manage/lessons/', title: t('manage.nav.lessons'), singular: t('manage.s.lesson'),
    notice: t('manage.legal_rule'),
    filters: [
      { name: 'course', label: t('manage.s.course'), optionsFrom: SOURCES.courses },
      { name: 'needs_review', label: t('manage.f.needs_review'), options: [{ value: 'true', label: t('common.yes') }, { value: 'false', label: t('common.no') }] },
    ],
    columns: [
      { label: t('manage.c.title'), render: (r) => <><p className="font-medium">{pickText(r.translations, 'title', language) || r.slug}</p><p className="text-xs text-ink-muted">{r.slug}</p></> },
      { label: t('manage.f.kind'), render: (r) => <ContentKindBadge kind={r.content_kind} /> },
      { label: t('manage.f.published'), render: (r) => yesNo(r.is_published) },
      { label: t('manage.f.needs_review'), render: (r) => (r.needs_review ? <Badge tone="amber">{t('common.yes')}</Badge> : <Badge tone="green">{t('common.no')}</Badge>) },
      { label: t('manage.c.languages'), render: (r) => <TranslationDots translations={r.translations} /> },
    ],
    fields: [
      { name: 'course', type: 'select', numeric: true, label: t('manage.s.course'), optionsFrom: SOURCES.courses, required: true },
      { name: 'topic', type: 'select', numeric: true, label: t('manage.s.topic'), optionsFrom: SOURCES.topics },
      { name: 'slug', label: t('manage.f.slug'), hint: t('manage.f.slug_hint'), required: true },
      { name: 'content_kind', type: 'select', label: t('manage.f.kind'), options: kinds, default: 'safety_advice' },
      { name: 'position', type: 'number', label: t('manage.f.position'), default: 0 },
      { name: 'estimated_minutes', type: 'number', label: t('manage.f.minutes'), default: 5 },
      { name: 'legal_references', type: 'multiselect', label: t('manage.f.legal_refs'), hint: t('manage.f.legal_refs_hint'), optionsFrom: SOURCES.legalReferences },
      ...publishFields, reviewField,
    ],
    translationFields: [
      { name: 'title', label: t('manage.c.title') },
      { name: 'summary', label: t('manage.f.summary'), type: 'textarea', rows: 2 },
      { name: 'objectives', label: t('manage.f.objectives'), type: 'textarea', rows: 3, hint: t('manage.f.one_per_line') },
      { name: 'body', label: t('manage.f.body'), type: 'textarea', rows: 14, hint: t('manage.f.body_hint') },
      { name: 'key_points', label: t('manage.f.key_points'), type: 'textarea', rows: 3, hint: t('manage.f.one_per_line') },
    ],
  }), [t, language, yesNo, kinds, publishFields, reviewField])
  return <ResourceManager config={config} />
}

export function TopicsPage() {
  const { t, language } = useCommon()
  const config = useMemo(() => ({
    endpoint: '/manage/topics/', title: t('manage.nav.topics'), singular: t('manage.s.topic'), description: t('manage.topics_text'),
    columns: [
      { label: t('manage.c.name'), render: (r) => <><p className="font-medium">{pickText(r.translations, 'name', language) || r.slug}</p><p className="text-xs text-ink-muted">{r.slug}</p></> },
      { label: t('manage.c.languages'), render: (r) => <TranslationDots translations={r.translations} /> },
    ],
    fields: [
      { name: 'slug', label: t('manage.f.slug'), hint: t('manage.f.slug_hint'), required: true },
      { name: 'icon', label: t('manage.f.icon'), hint: t('manage.f.icon_hint') },
      { name: 'position', type: 'number', label: t('manage.f.position'), default: 0 },
    ],
    translationFields: [{ name: 'name', label: t('manage.c.name') }, { name: 'description', label: t('manage.f.description'), type: 'textarea', rows: 3 }],
  }), [t, language])
  return <ResourceManager config={config} />
}

export function SignsPage() {
  const { t, language, yesNo, publishFields, reviewField } = useCommon()
  const config = useMemo(() => ({
    endpoint: '/manage/signs/', title: t('manage.nav.signs'), singular: t('manage.s.sign'), notice: t('manage.signs_rule'),
    filters: [{ name: 'category', label: t('manage.s.category'), optionsFrom: SOURCES.signCategories }],
    columns: [
      { label: '', render: (r) => (r.image ? <img src={r.image} alt="" className="size-10 object-contain" /> : <span className="block size-10 rounded bg-surface" />) },
      { label: t('manage.c.name'), render: (r) => <><p className="font-medium">{pickText(r.translations, 'name', language)}</p><p className="text-xs text-ink-muted">{r.code}</p></> },
      { label: t('manage.f.published'), render: (r) => yesNo(r.is_published) },
      { label: t('manage.f.needs_review'), render: (r) => (r.needs_review ? <Badge tone="amber">{t('common.yes')}</Badge> : <Badge tone="green">{t('common.no')}</Badge>) },
      { label: t('manage.c.languages'), render: (r) => <TranslationDots translations={r.translations} /> },
    ],
    fields: [
      { name: 'category', type: 'select', numeric: true, label: t('manage.s.category'), optionsFrom: SOURCES.signCategories, required: true },
      { name: 'code', label: t('manage.f.code'), hint: t('manage.f.code_hint'), required: true },
      { name: 'position', type: 'number', label: t('manage.f.position'), default: 0 },
      { name: 'legal_references', type: 'multiselect', label: t('manage.f.legal_refs'), optionsFrom: SOURCES.legalReferences },
      ...publishFields, reviewField,
    ],
    translationFields: [
      { name: 'name', label: t('manage.c.name') },
      { name: 'meaning', label: t('signs.meaning'), type: 'textarea', rows: 3 },
      { name: 'driver_action', label: t('signs.what_to_do'), type: 'textarea', rows: 3 },
      { name: 'notes', label: t('manage.f.notes'), type: 'textarea', rows: 2 },
    ],
    image: { field: 'image', label: t('manage.f.sign_image') },
  }), [t, language, yesNo, publishFields, reviewField])
  return (
    <>
      <ResourceManager config={config} />
      <div className="mt-10"><SignCategoriesPage /></div>
    </>
  )
}

function SignCategoriesPage() {
  const { t, language } = useCommon()
  const config = useMemo(() => ({
    endpoint: '/manage/sign-categories/', title: t('manage.sign_categories'), singular: t('manage.s.category'), searchable: false,
    columns: [
      { label: t('manage.c.name'), render: (r) => <><p className="font-medium">{pickText(r.translations, 'name', language)}</p><p className="text-xs text-ink-muted">{r.slug}</p></> },
      { label: t('manage.nav.signs'), render: (r) => r.sign_count },
      { label: t('manage.c.languages'), render: (r) => <TranslationDots translations={r.translations} /> },
    ],
    fields: [
      { name: 'slug', label: t('manage.f.slug'), required: true },
      { name: 'position', type: 'number', label: t('manage.f.position'), default: 0 },
    ],
    translationFields: [{ name: 'name', label: t('manage.c.name') }, { name: 'description', label: t('manage.f.description'), type: 'textarea', rows: 2 }],
  }), [t, language])
  return <ResourceManager config={config} />
}

export function QuestionsPage() {
  const { t, language, yesNo, kinds, reviewField, difficulties } = useCommon()
  const config = useMemo(() => ({
    endpoint: '/manage/questions/', title: t('manage.nav.questions'), singular: t('manage.s.question'), hasOptions: true,
    notice: t('manage.questions_rule'),
    filters: [
      { name: 'topic', label: t('manage.s.topic'), optionsFrom: SOURCES.topics },
      { name: 'difficulty', label: t('practice.difficulty'), options: difficulties },
      { name: 'is_active', label: t('manage.f.active'), options: [{ value: 'true', label: t('common.yes') }, { value: 'false', label: t('common.no') }] },
    ],
    columns: [
      { label: t('manage.c.question'), render: (r) => <p className="line-clamp-2 max-w-md font-medium">{pickText(r.translations, 'prompt', language)}</p> },
      { label: t('practice.difficulty'), render: (r) => t(`practice.${r.difficulty}`) },
      { label: t('manage.f.active'), render: (r) => yesNo(r.is_active) },
      { label: t('manage.c.used'), render: (r) => r.usage_count },
      { label: t('manage.c.languages'), render: (r) => <TranslationDots translations={r.translations} /> },
    ],
    fields: [
      { name: 'topic', type: 'select', numeric: true, label: t('manage.s.topic'), optionsFrom: SOURCES.topics },
      { name: 'sign', type: 'select', numeric: true, label: t('manage.f.sign'), optionsFrom: SOURCES.signs },
      { name: 'difficulty', type: 'select', label: t('practice.difficulty'), options: difficulties, default: 'medium' },
      { name: 'content_kind', type: 'select', label: t('manage.f.kind'), options: kinds, default: 'practice' },
      { name: 'lessons', type: 'multiselect', label: t('manage.f.lessons'), optionsFrom: SOURCES.lessons },
      { name: 'legal_references', type: 'multiselect', label: t('manage.f.legal_refs'), optionsFrom: SOURCES.legalReferences },
      { name: 'is_active', type: 'checkbox', label: t('manage.f.active'), hint: t('manage.f.active_hint') },
      { name: 'is_premium', type: 'checkbox', label: t('manage.f.premium') },
      reviewField,
    ],
    translationFields: [
      { name: 'prompt', label: t('manage.c.question'), type: 'textarea', rows: 2 },
      { name: 'explanation', label: t('manage.f.explanation'), type: 'textarea', rows: 3, hint: t('manage.f.explanation_hint') },
    ],
    image: { field: 'image', label: t('manage.f.question_image') },
  }), [t, language, yesNo, kinds, reviewField, difficulties])
  return <ResourceManager config={config} />
}

export function AssessmentsPage() {
  const { t, language, yesNo } = useCommon()
  const config = useMemo(() => ({
    endpoint: '/manage/assessments/', title: t('manage.nav.assessments'), singular: t('manage.s.assessment'), searchable: false,
    notice: t('manage.assessments_rule'),
    columns: [
      { label: t('manage.c.title'), render: (r) => <><p className="font-medium">{pickText(r.translations, 'title', language) || r.slug}</p><p className="text-xs text-ink-muted">{r.slug}</p></> },
      { label: t('manage.f.type'), render: (r) => (r.kind === 'mock_exam' ? t('nav.exams') : t('nav.practice')) },
      { label: t('exams.questions'), render: (r) => r.question_count },
      { label: t('exams.time'), render: (r) => (r.time_limit_seconds ? `${Math.round(r.time_limit_seconds / 60)} min` : '–') },
      { label: t('manage.f.published'), render: (r) => yesNo(r.is_published) },
    ],
    fields: [
      { name: 'slug', label: t('manage.f.slug'), required: true },
      { name: 'kind', type: 'select', label: t('manage.f.type'), default: 'practice',
        options: [{ value: 'practice', label: t('nav.practice') }, { value: 'mock_exam', label: t('nav.exams') }] },
      { name: 'question_count', type: 'number', label: t('exams.questions'), default: 10 },
      { name: 'time_limit_seconds', type: 'number', label: t('manage.f.time_limit'), hint: t('manage.f.time_limit_hint') },
      { name: 'pass_mark_percent', type: 'number', label: t('manage.f.pass_mark'), hint: t('manage.f.pass_mark_hint') },
      { name: 'feedback_timing', type: 'select', label: t('manage.f.feedback'), default: 'after_submit',
        options: [{ value: 'immediate', label: t('manage.f.feedback_immediate') }, { value: 'after_submit', label: t('manage.f.feedback_end') }] },
      { name: 'difficulty', type: 'select', label: t('practice.difficulty'), placeholder: t('practice.any_difficulty'),
        options: ['easy', 'medium', 'hard'].map((d) => ({ value: d, label: t(`practice.${d}`) })) },
      { name: 'topics', type: 'multiselect', label: t('manage.f.topics'), hint: t('manage.f.topics_hint'), optionsFrom: SOURCES.topics },
      { name: 'position', type: 'number', label: t('manage.f.position'), default: 0 },
      { name: 'is_published', type: 'checkbox', label: t('manage.f.published') },
      { name: 'is_premium', type: 'checkbox', label: t('manage.f.premium') },
    ],
    translationFields: [
      { name: 'title', label: t('manage.c.title') },
      { name: 'description', label: t('manage.f.description'), type: 'textarea', rows: 2 },
      { name: 'instructions', label: t('manage.f.instructions'), type: 'textarea', rows: 4 },
    ],
  }), [t, language, yesNo])
  return <ResourceManager config={config} />
}

export function LegalPage() {
  const { t, language, legalStatuses: statuses } = useCommon()
  const sources = useMemo(() => ({
    endpoint: '/manage/legal-sources/', title: t('manage.nav.legal'), singular: t('manage.s.source'), description: t('manage.legal_text'),
    columns: [
      { label: t('manage.c.title'), render: (r) => <><p className="font-medium">{r.title}</p><p className="text-xs text-ink-muted">{r.reference_number}</p></> },
      { label: t('manage.f.published_on'), render: (r) => formatDate(r.published_on, language) },
      { label: t('manage.f.status'), render: (r) => <Badge tone={LEGAL_TONE[r.status]}>{t(`manage.legal_status.${r.status}`)}</Badge> },
      { label: t('manage.f.last_checked'), render: (r) => formatDate(r.last_checked_on, language) || '–' },
      { label: t('manage.c.provisions'), render: (r) => r.reference_count },
    ],
    fields: [
      { name: 'title', label: t('manage.c.title'), required: true, wide: true },
      { name: 'reference_number', label: t('manage.f.reference_number') },
      { name: 'publisher', label: t('manage.f.publisher') },
      { name: 'gazette_reference', label: t('manage.f.gazette') },
      { name: 'published_on', type: 'date', label: t('manage.f.published_on') },
      { name: 'url', type: 'url', label: t('manage.f.url'), wide: true },
      { name: 'status', type: 'select', label: t('manage.f.status'), options: statuses, default: 'unverified', hint: t('manage.f.status_hint') },
      { name: 'last_checked_on', type: 'date', label: t('manage.f.last_checked') },
      { name: 'notes', type: 'textarea', label: t('manage.f.notes') },
    ],
  }), [t, language, statuses])
  const references = useMemo(() => ({
    endpoint: '/manage/legal-references/', title: t('manage.provisions'), singular: t('manage.s.provision'),
    filters: [{ name: 'source', label: t('manage.s.source'), optionsFrom: SOURCES.legalSources }],
    columns: [
      { label: t('manage.s.provision'), render: (r) => <><p className="font-medium">{r.provision}</p><p className="text-xs text-ink-muted">{r.source_label}</p></> },
      { label: t('manage.f.verified_on'), render: (r) => (r.verified_on ? `${formatDate(r.verified_on, language)} · ${r.verified_by_email ?? ''}` : '–') },
      { label: t('manage.c.verified'), render: (r) => (r.is_verified ? <Badge tone="green">{t('common.yes')}</Badge> : <Badge tone="amber">{t('common.no')}</Badge>) },
    ],
    fields: [
      { name: 'source', type: 'select', numeric: true, label: t('manage.s.source'), optionsFrom: SOURCES.legalSources, required: true },
      { name: 'provision', label: t('manage.s.provision'), hint: t('manage.f.provision_hint'), required: true },
      { name: 'summary', type: 'textarea', label: t('manage.f.summary') },
      { name: 'verified_on', type: 'date', label: t('manage.f.verified_on'), hint: t('manage.f.verified_hint') },
    ],
  }), [t, language])
  return (
    <>
      <ResourceManager config={sources} />
      <div className="mt-10"><ResourceManager config={references} /></div>
    </>
  )
}

export function PlansPage() {
  const { t, language, yesNo } = useCommon()
  const config = useMemo(() => ({
    endpoint: '/manage/plans/', title: t('manage.nav.plans'), singular: t('manage.s.plan'), searchable: false,
    description: t('manage.plans_text'),
    columns: [
      { label: t('manage.c.name'), render: (r) => <><p className="font-medium">{pickText(r.translations, 'name', language) || r.code}</p><p className="text-xs text-ink-muted">{r.code}</p></> },
      { label: t('manage.f.price'), render: (r) => formatRwf(r.price_rwf) },
      { label: t('manage.f.duration'), render: (r) => t('plans.days', { days: r.duration_days }) },
      { label: t('manage.f.active'), render: (r) => yesNo(r.is_active) },
    ],
    fields: [
      { name: 'code', label: t('manage.f.code'), required: true },
      { name: 'price_rwf', type: 'number', label: t('manage.f.price'), required: true },
      { name: 'duration_days', type: 'number', label: t('manage.f.duration_days'), required: true, default: 30 },
      { name: 'position', type: 'number', label: t('manage.f.position'), default: 0 },
      { name: 'is_active', type: 'checkbox', label: t('manage.f.active'), hint: t('manage.f.plan_active_hint') },
    ],
    translationFields: [
      { name: 'name', label: t('manage.c.name') },
      { name: 'description', label: t('manage.f.description'), type: 'textarea', rows: 2 },
      { name: 'features', label: t('manage.f.features'), type: 'textarea', rows: 4, hint: t('manage.f.one_per_line') },
    ],
  }), [t, language, yesNo])
  return <ResourceManager config={config} />
}
