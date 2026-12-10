import { Link } from 'react-router'

/** Placeholder brand mark until the platform name and logo are final. */
export default function Logo({ to = '/', inverted = false }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 font-bold tracking-tight" aria-label="Road Safety, home">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#15803d" />
        <path d="M13 25 15 7h2l2 18" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M16 10.5v2.5M16 16v2.5M16 21.5v2" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className={inverted ? 'text-white' : 'text-ink'}>
        Road<span className="text-primary">Safety</span>
      </span>
    </Link>
  )
}
