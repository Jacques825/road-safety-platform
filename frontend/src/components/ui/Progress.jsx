export function ProgressBar({ value, label, tone = 'primary', className = '' }) {
  const percent = Math.max(0, Math.min(100, Math.round(value || 0)))
  const colour = tone === 'accent' ? 'bg-accent' : 'bg-primary'
  return (
    <div className={className}>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={percent}
        aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className={`h-full rounded-full ${colour} transition-[width] duration-300`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export function ProgressRing({ value, size = 96, stroke = 9, children, label }) {
  const percent = Math.max(0, Math.min(100, Math.round(value || 0)))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}
      role="img" aria-label={label ?? `${percent}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#15803d" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)} className="transition-[stroke-dashoffset] duration-500" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-center">{children ?? `${percent}%`}</span>
    </div>
  )
}
