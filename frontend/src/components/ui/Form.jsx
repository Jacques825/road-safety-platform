import { useId } from 'react'

const INPUT = 'w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-slate-400 ' +
  'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-surface aria-[invalid=true]:border-danger'

/**
 * Label + control + hint + error, wired for screen readers.
 * <Field label="Email" error={errors.email}>{(props) => <Input {...props} type="email" />}</Field>
 */
export function Field({ label, hint, error, required, children, className = '' }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  const message = Array.isArray(error) ? error.join(' ') : error
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
          {label}{required && <span className="text-danger" aria-hidden="true"> *</span>}
        </label>
      )}
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': Boolean(error) || undefined, required })}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">{message}</p>}
    </div>
  )
}

export function Input({ className = '', ...props }) {
  return <input className={`${INPUT} ${className}`} {...props} />
}

export function Textarea({ className = '', rows = 4, ...props }) {
  return <textarea rows={rows} className={`${INPUT} ${className}`} {...props} />
}

export function Select({ className = '', options = [], placeholder, ...props }) {
  return (
    <select className={`${INPUT} ${className}`} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  )
}

export function Checkbox({ label, hint, className = '', ...props }) {
  const id = useId()
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <input id={id} type="checkbox" className="mt-0.5 size-5 rounded border-border accent-primary" {...props} />
      <label htmlFor={id} className="text-sm">
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-xs text-ink-muted">{hint}</span>}
      </label>
    </div>
  )
}
