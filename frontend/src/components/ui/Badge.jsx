const TONES = {
  neutral: 'bg-surface text-ink-muted',
  green: 'bg-primary-soft text-green-900',
  amber: 'bg-accent-soft text-amber-900',
  red: 'bg-danger-soft text-red-900',
  blue: 'bg-sky-100 text-sky-900',
  navy: 'bg-ink text-white',
}

export default function Badge({ tone = 'neutral', icon: Icon, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]} ${className}`}>
      {Icon && <Icon className="size-3.5" aria-hidden="true" />}
      {children}
    </span>
  )
}
