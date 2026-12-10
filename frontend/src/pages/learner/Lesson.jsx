import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Clock, Target } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ContentKindBadge, ContentNotices, SourceCitations } from '../../components/ContentNotices'
import Markdown from '../../components/Markdown'
import UpgradePrompt from '../../components/UpgradePrompt'
import VideoEmbed from '../../components/VideoEmbed'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { ErrorState, Spinner } from '../../components/ui/Feedback'
import { useToast } from '../../components/ui/Toast'
import { useApi } from '../../hooks/useApi'
import { useI18n } from '../../i18n/I18nProvider'
import { api } from '../../services/api'

export default function Lesson() {
  const { t } = useI18n()
  const { courseSlug, lessonSlug } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const base = `/courses/${courseSlug}/lessons/${lessonSlug}/`
  const { data: lesson, error, loading, reload, setData } = useApi(base)
  const [completing, setCompleting] = useState(false)

  // Opening a lesson marks it "in progress" so the dashboard can offer "continue".
  useEffect(() => {
    if (lesson && !lesson.progress) api.post(`${base}progress/`, { action: 'view' }).catch(() => null)
  }, [lesson, base])

  if (loading) return <Spinner />
  if (error?.code === 'premium_required') return <UpgradePrompt />
  if (error) return <ErrorState error={error} onRetry={reload} />

  async function complete() {
    setCompleting(true)
    try {
      await api.post(`${base}progress/`, { action: 'complete' })
      setData((current) => ({ ...current, progress: 'completed' }))
      toast(t('lesson.completed_toast'))
      if (lesson.next_slug) navigate(`/app/learn/${courseSlug}/${lesson.next_slug}`)
    } catch {
      toast(t('errors.generic'), 'error')
    } finally {
      setCompleting(false)
    }
  }

  return (
    <article className="mx-auto max-w-3xl">
      <nav className="mb-4 flex flex-wrap gap-1 text-sm text-ink-muted" aria-label={t('common.breadcrumb')}>
        <Link to="/app/learn" className="hover:text-primary">{t('learn.title')}</Link><span>/</span>
        <Link to={`/app/learn/${courseSlug}`} className="hover:text-primary">{lesson.course.title}</Link>
      </nav>

      <header>
        <p className="text-sm font-medium text-primary">{t('learn.lesson_of', { n: lesson.position, total: lesson.lesson_count })}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{lesson.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <ContentKindBadge kind={lesson.content_kind} />
          <span className="inline-flex items-center gap-1 text-sm text-ink-muted">
            <Clock className="size-4" aria-hidden="true" />{t('learn.minutes', { n: lesson.estimated_minutes })}
          </span>
          {lesson.progress === 'completed' && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
              <CheckCircle2 className="size-4" aria-hidden="true" />{t('lesson.completed')}
            </span>
          )}
        </div>
        {lesson.summary && <p className="mt-4 text-lg text-ink-muted">{lesson.summary}</p>}
      </header>

      <div className="mt-6 space-y-6">
        <ContentNotices item={lesson} needsReview={lesson.needs_review} />

        {lesson.objectives.length > 0 && (
          <Card className="bg-primary-soft/40">
            <h2 className="flex items-center gap-2 font-semibold">
              <Target className="size-5 text-primary" aria-hidden="true" />{t('lesson.objectives')}
            </h2>
            <ul className="mt-3 space-y-2">
              {lesson.objectives.map((objective) => (
                <li key={objective} className="flex gap-2 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />{objective}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {lesson.media.map((media) => (media.kind === 'video'
          ? <VideoEmbed key={media.id} provider={media.video_provider} videoId={media.video_id} caption={media.caption} />
          : (
            <figure key={media.id}>
              <img src={media.image} alt={media.caption || ''} loading="lazy" className="w-full rounded-2xl border border-border" />
              {media.caption && <figcaption className="mt-2 text-sm text-ink-muted">{media.caption}</figcaption>}
            </figure>
          )))}

        <Markdown source={lesson.body} />

        {lesson.key_points.length > 0 && (
          <section className="rounded-2xl bg-ink p-6 text-white">
            <h2 className="font-semibold text-accent">{t('lesson.remember')}</h2>
            <ul className="mt-3 space-y-2">
              {lesson.key_points.map((point) => (
                <li key={point} className="flex gap-2"><span className="text-accent" aria-hidden="true">•</span>{point}</li>
              ))}
            </ul>
          </section>
        )}

        <SourceCitations references={lesson.legal_references} />

        {lesson.practice_question_count > 0 && lesson.topic && (
          <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">{t('lesson.practice_title')}</h2>
              <p className="text-sm text-ink-muted">{t('lesson.practice_text', { n: lesson.practice_question_count })}</p>
            </div>
            <Button to={`/app/practice?topic=${lesson.topic.slug}`} variant="secondary" icon={ClipboardCheck}>
              {t('lesson.practice_cta')}
            </Button>
          </Card>
        )}
      </div>

      <footer className="mt-10 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        {lesson.previous_slug
          ? <Button to={`/app/learn/${courseSlug}/${lesson.previous_slug}`} variant="ghost" icon={ArrowLeft}>{t('lesson.previous')}</Button>
          : <span />}
        {lesson.progress === 'completed' ? (
          lesson.next_slug
            ? <Button to={`/app/learn/${courseSlug}/${lesson.next_slug}`} iconRight={ArrowRight}>{t('lesson.next')}</Button>
            : <Button to={`/app/learn/${courseSlug}`} variant="secondary">{t('lesson.back_to_course')}</Button>
        ) : (
          <Button onClick={complete} loading={completing} icon={CheckCircle2}>
            {lesson.next_slug ? t('lesson.complete_next') : t('lesson.complete')}
          </Button>
        )}
      </footer>
    </article>
  )
}
