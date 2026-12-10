import { LoaderCircle } from 'lucide-react'
import { Link } from 'react-router'

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover focus-visible:outline-primary',
  secondary: 'bg-white text-ink border border-border hover:bg-surface focus-visible:outline-primary',
  ghost: 'text-ink hover:bg-surface focus-visible:outline-primary',
  danger: 'bg-danger text-white hover:bg-red-800 focus-visible:outline-danger',
  accent: 'bg-accent text-ink hover:bg-amber-400 focus-visible:outline-accent',
  link: 'text-primary hover:underline px-0! py-0! h-auto!',
}
const SIZES = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-4 text-[15px] gap-2',
  lg: 'h-12 px-6 text-base gap-2',
}

/**
 * <Button>Save</Button>   <Button to="/app" variant="secondary">Back</Button>
 * Renders a router <Link> when `to` is given, otherwise a <button>.
 */
export default function Button({
  variant = 'primary', size = 'md', to, loading = false, icon: Icon, iconRight: IconRight,
  className = '', children, disabled, type = 'button', ...props
}) {
  const classes = [
    'inline-flex items-center justify-center rounded-xl font-semibold whitespace-nowrap transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
    VARIANTS[variant], SIZES[size], className,
  ].join(' ')
  const content = (
    <>
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        : Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
      {children}
      {IconRight && <IconRight className="size-4 shrink-0" aria-hidden="true" />}
    </>
  )
  if (to) return <Link to={to} className={classes} {...props}>{content}</Link>
  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading} {...props}>
      {content}
    </button>
  )
}
