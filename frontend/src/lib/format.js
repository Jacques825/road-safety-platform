const LOCALES = { rw: 'rw-RW', en: 'en-GB', fr: 'fr-FR' }

function locale(language) {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf(LOCALES[language]).length ? LOCALES[language] : 'en-GB'
  } catch {
    return 'en-GB'
  }
}

export function formatDate(value, language, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return ''
  return new Intl.DateTimeFormat(locale(language), { timeZone: 'Africa/Kigali', ...options }).format(new Date(value))
}

export function formatDateTime(value, language) {
  return formatDate(value, language, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function formatRwf(amount) {
  return `${new Intl.NumberFormat('en-US').format(amount)} RWF`
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds))
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
