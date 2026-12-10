import { PlayCircle } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../i18n/I18nProvider'

const SOURCES = {
  youtube: (id) => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`,
  vimeo: (id) => `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1`,
}

/** Loads the video player only when the learner taps play, to save mobile data. */
export default function VideoEmbed({ provider, videoId, caption }) {
  const { t } = useI18n()
  const [playing, setPlaying] = useState(false)
  const source = SOURCES[provider]?.(videoId)
  if (!source) return null
  return (
    <figure>
      <div className="aspect-video overflow-hidden rounded-2xl bg-ink">
        {playing ? (
          <iframe src={source} title={caption || t('lesson.video')} className="size-full" loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : (
          <button type="button" onClick={() => setPlaying(true)}
            className="flex size-full flex-col items-center justify-center gap-2 text-white hover:bg-slate-800">
            <PlayCircle className="size-14" aria-hidden="true" />
            <span className="font-semibold">{t('lesson.play_video')}</span>
            <span className="text-xs text-slate-300">{t('lesson.video_data_note')}</span>
          </button>
        )}
      </div>
      {caption && <figcaption className="mt-2 text-sm text-ink-muted">{caption}</figcaption>}
    </figure>
  )
}
