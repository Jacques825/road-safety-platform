import { BookOpen, CheckCircle2, ChevronRight, Circle, CircleDot, Clock, Lock } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ContentKindBadge, ContentNotices } from '../../components/ContentNotices'
import UpgradePrompt from '../../components/UpgradePrompt'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import { CardSkeletons, EmptyState, ErrorState } from '../../components/ui/Feedback'
import PageHeader from '../../components/ui/PageHeader'
import { ProgressBar } from '../../components/ui/Progress'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'

export function Courses() {
  const { t } = useI18n()
  const { data, error, loading, reload } = useApi('/courses/')
  return (
    <>
      <PageHeader title={t('learn.title')} description={t('learn.subtitle')} />
      {loading && <CardSkeletons />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && !data.length && <EmptyState icon={BookOpen} title={t('learn.empty_title')}>{t('learn.empty_text')}</EmptyState>}
      {data?.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((course) => {
            const percent = course.lesson_count ? (100 * course.completed_count) / course.lesson_count : 0
            return (
              <Link key={course.slug} to={`/app/learn/${course.slug}`}
                className="group flex flex-col rounded-2xl border border-border bg-white p-6 shadow-sm hover:border-primary">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <BookOpen className="size-6" aria-hidden="true" />
                  </span>
                  {course.is_premium && <Badge tone="amber" icon={course.is_locked ? Lock : undefined}>Premium</Badge>}
                </div>
                <h2 className="mt-4 text-lg font-semibold group-hover:text-primary">{course.title}</h2>
                <p className="mt-1 line-clamp-3 flex-1 text-sm text-ink-muted">{course.summary}</p>
                <div className="mt-5 text-xs text-ink-muted">
                  <div className="mb-1.5 flex justify-between">
                    <span>{t('learn.lessons_count', { done: course.completed_count, total: course.lesson_count })}</span>
                    <span>{t('learn.minutes', { n: course.estimated_minutes })}</span>
                  </div>
                  <ProgressBar value={percent} label={course.title} />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}

function StatusIcon({ lesson }) {
  if (lesson.is_locked) return <Lock className="size-5 text-amber-600" aria-hidden="true" />
  if (lesson.progress === 'completed') return <CheckCircle2 className="size-5 text-primary" aria-hidden="true" />
  if (lesson.progress === 'in_progress') return <CircleDot className="size-5 text-sky-700" aria-hidden="true" />
  return <Circle className="size-5 text-slate-300" aria-hidden="true" />
}

export function CourseDetail() {
  const { t } = useI18n()
  const { courseSlug } = useParams()
  const { data: course, error, loading, reload } = useApi(`/courses/${courseSlug}/`)
  if (loading) return <CardSkeletons count={2} />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const percent = course.lesson_count ? (100 * course.completed_count) / course.lesson_count : 0

  return (
    <>
      <nav className="mb-3 text-sm text-ink-muted" aria-label={t('common.breadcrumb')}>
        <Link to="/app/learn" className="hover:text-primary">{t('learn.title')}</Link>
      </nav>
      <PageHeader title={course.title} description={course.summary} />
      <ContentNotices item={course} />
      <Card className="my-6">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-medium">{t('learn.lessons_count', { done: course.completed_count, total: course.lesson_count })}</span>
          <span className="text-ink-muted">{Math.round(percent)}%</span>
        </div>
        <ProgressBar value={percent} label={course.title} />
      </Card>
      {course.is_locked && <div className="mb-6"><UpgradePrompt compact /></div>}
      {!course.lessons.length && <EmptyState icon={BookOpen} title={t('learn.no_lessons')} />}
      <ol className="space-y-2">
        {course.lessons.map((lesson, index) => (
          <li key={lesson.slug}>
            <Link to={`/app/learn/${course.slug}/${lesson.slug}`}
              className="flex items-center gap-4 rounded-2xl border border-border bg-white p-4 hover:border-primary">
              <StatusIcon lesson={lesson} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-ink-muted">{t('learn.lesson_n', { n: index + 1 })}</span>
                <span className="block font-semibold">{lesson.title}</span>
                {lesson.summary && <span className="mt-0.5 block line-clamp-2 text-sm text-ink-muted">{lesson.summary}</span>}
                <span className="mt-2 flex flex-wrap items-center gap-2">
                  <ContentKindBadge kind={lesson.content_kind} />
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <Clock className="size-3.5" aria-hidden="true" />{t('learn.minutes', { n: lesson.estimated_minutes })}
                  </span>
                  {lesson.is_premium && <Badge tone="amber">Premium</Badge>}
                </span>
              </span>
              <ChevronRight className="size-5 text-ink-muted" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
    </>
  )
}
