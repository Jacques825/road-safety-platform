import { ChevronLeft, ChevronRight, ImagePlus, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Alert, EmptyState, ErrorState, Spinner, useErrorMessage } from '../../components/ui/Feedback'
import { Checkbox, Field, Input, Select, Textarea } from '../../components/ui/Form'
import { ConfirmDialog, Modal } from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/Toast'
import { useApi } from '../../hooks/useApi'
import { LANGUAGES, useI18n } from '../../i18n/I18nProvider'
import { api } from '../../services/api'

export const REVIEW_TONES = { approved: 'green', in_review: 'blue', draft: 'neutral' }

/** Little coloured dots showing each language's translation status. */
export function TranslationDots({ translations = [] }) {
  const byLang = Object.fromEntries(translations.map((tr) => [tr.language, tr.review_status]))
  const colour = { approved: 'bg-primary', in_review: 'bg-sky-500', draft: 'bg-slate-400' }
  return (
    <span className="flex gap-1.5">
      {LANGUAGES.map((lang) => (
        <span key={lang.code} title={`${lang.label}: ${byLang[lang.code] ?? 'missing'}`}
          className={`inline-flex items-center gap-1 rounded px-1 text-[11px] font-semibold ${byLang[lang.code] ? 'text-ink' : 'text-slate-300 line-through'}`}>
          <span className={`size-2 rounded-full ${byLang[lang.code] ? colour[byLang[lang.code]] : 'bg-slate-200'}`} />
          {lang.short}
        </span>
      ))}
    </span>
  )
}

/** The text of a row in the best available language, for table cells. */
export function pickText(translations, field, language) {
  if (!translations?.length) return ''
  const preferred = translations.find((tr) => tr.language === language) ?? translations.find((tr) => tr.language === 'en') ?? translations[0]
  return preferred?.[field] ?? ''
}

function useOptions(source) {
  const { data } = useApi(source ? source.endpoint : null)
  const { language } = useI18n()
  return useMemo(() => {
    if (!source || !data) return []
    const rows = Array.isArray(data) ? data : data.results ?? []
    return rows.map((row) => ({ value: String(row.id), label: source.label(row, language) }))
  }, [data, source, language])
}

function FieldControl({ field, value, onChange, error }) {
  const options = useOptions(field.optionsFrom)
  const opts = field.options ?? options
  if (field.type === 'checkbox') {
    return <Checkbox label={field.label} hint={field.hint} checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
  }
  return (
    <Field label={field.label} hint={field.hint} error={error} required={field.required}>
      {(p) => {
        if (field.type === 'select') {
          return <Select {...p} value={value == null ? '' : String(value)} options={opts} placeholder={field.placeholder ?? '—'}
            onChange={(e) => onChange(e.target.value === '' ? null : (field.numeric ? Number(e.target.value) : e.target.value))} />
        }
        if (field.type === 'multiselect') {
          return (
            <select {...p} multiple value={(value ?? []).map(String)} size={Math.min(6, Math.max(3, opts.length))}
              onChange={(e) => onChange([...e.target.selectedOptions].map((o) => Number(o.value)))}
              className="w-full rounded-xl border border-border bg-white p-2 text-sm">
              {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          )
        }
        if (field.type === 'textarea') return <Textarea {...p} value={value ?? ''} onChange={(e) => onChange(e.target.value)} rows={field.rows ?? 4} />
        return (
          <Input {...p} type={field.type ?? 'text'} value={value ?? ''}
            onChange={(e) => onChange(field.type === 'number' ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value)} />
        )
      }}
    </Field>
  )
}

function OptionsEditor({ options, onChange, language, error, t }) {
  const update = (index, patch) => onChange(options.map((o, i) => (i === index ? { ...o, ...patch } : o)))
  const setText = (index, text) => {
    const option = options[index]
    const translations = { ...(option.translations ?? {}), [language]: text }
    update(index, { translations })
  }
  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 text-sm font-medium">{t('manage.options', { lang: language.toUpperCase() })}</legend>
      {options.map((option, index) => (
        <div key={option.key} className="flex items-center gap-2">
          <input type="radio" name="correct-option" checked={option.is_correct} aria-label={t('manage.correct')}
            onChange={() => onChange(options.map((o, i) => ({ ...o, is_correct: i === index })))} className="size-5 accent-primary" />
          <Input value={option.translations?.[language] ?? ''} onChange={(e) => setText(index, e.target.value)}
            placeholder={`${t('manage.answer')} ${String.fromCharCode(65 + index)}`} />
          <button type="button" onClick={() => onChange(options.filter((_, i) => i !== index))} disabled={option.id != null && option.locked}
            className="rounded-lg p-2 text-ink-muted hover:bg-surface disabled:opacity-30" aria-label={t('common.delete')}>
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <Button size="sm" variant="ghost" icon={Plus}
        onClick={() => onChange([...options, { key: Math.random(), is_correct: options.length === 0, translations: {} }])}>
        {t('manage.add_answer')}
      </Button>
      <p className="text-xs text-ink-muted">{t('manage.options_hint')}</p>
      {error && <p className="text-sm text-danger">{typeof error === 'string' ? error : JSON.stringify(error)}</p>}
    </fieldset>
  )
}

function toFormState(config, row) {
  const values = {}
  for (const field of config.fields) values[field.name] = row ? row[field.name] : field.default ?? (field.type === 'multiselect' ? [] : field.type === 'checkbox' ? false : null)
  const translations = {}
  for (const tr of row?.translations ?? []) translations[tr.language] = { ...tr }
  const options = (row?.options ?? []).map((o) => ({
    key: o.id, id: o.id, is_correct: o.is_correct, position: o.position,
    translations: Object.fromEntries(o.translations.map((tr) => [tr.language, tr.text])),
  }))
  return { values, translations, options }
}

function Editor({ config, row, onClose, onSaved }) {
  const { t } = useI18n()
  const toast = useToast()
  const toMessage = useErrorMessage()
  const [state, setState] = useState(() => toFormState(config, row))
  const [lang, setLang] = useState('en')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [image, setImage] = useState(row?.[config.image?.field] ?? null)
  const [uploading, setUploading] = useState(false)

  const setValue = (name, value) => setState((s) => ({ ...s, values: { ...s.values, [name]: value } }))
  const setTr = (field, value) => setState((s) => ({
    ...s, translations: { ...s.translations, [lang]: { review_status: 'draft', ...s.translations[lang], language: lang, [field]: value } },
  }))
  const current = state.translations[lang] ?? {}

  function payload() {
    const body = { ...state.values }
    if (config.translationFields) {
      const required = config.translationFields[0].name
      body.translations = Object.values(state.translations)
        .filter((tr) => (tr[required] ?? '').trim())
        .map((tr) => {
          const clean = { language: tr.language, review_status: tr.review_status ?? 'draft' }
          for (const f of config.translationFields) clean[f.name] = tr[f.name] ?? ''
          return clean
        })
    }
    if (config.hasOptions) {
      const languages = body.translations.map((tr) => tr.language)
      const statusOf = Object.fromEntries(body.translations.map((tr) => [tr.language, tr.review_status]))
      body.options = state.options.map((o, index) => ({
        ...(o.id != null ? { id: o.id } : {}),
        is_correct: o.is_correct,
        position: index,
        translations: languages.filter((l) => (o.translations?.[l] ?? '').trim())
          .map((l) => ({ language: l, text: o.translations[l], review_status: statusOf[l] })),
      }))
    }
    return body
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true); setErrors({}); setFormError(null)
    try {
      const saved = row
        ? await api.patch(`${config.endpoint}${row.id}/`, payload())
        : await api.post(config.endpoint, payload())
      toast(t('manage.saved'))
      onSaved(saved, !row)
    } catch (error) {
      const fields = error.fieldErrors ?? {}
      setErrors(fields)
      const general = fields.non_field_errors ?? (Array.isArray(fields) ? fields : null)
      setFormError(general ? [].concat(general).join(' ') : (Object.keys(fields).length ? t('manage.fix_errors') : toMessage(error)))
    } finally {
      setSaving(false)
    }
  }

  async function upload(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const form = new FormData()
    form.append('image', file)
    setUploading(true)
    try {
      const result = await api.post(`${config.endpoint}${row.id}/image/`, form)
      setImage(result.image)
      toast(t('manage.image_uploaded'))
    } catch (error) {
      toast(error.data?.image?.join?.(' ') ?? toMessage(error), 'error')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const translationErrors = Array.isArray(errors.translations) ? errors.translations : null
  return (
    <Modal open onClose={onClose} wide title={row ? t('manage.edit_item', { name: config.singular }) : t('manage.new_item', { name: config.singular })}
      footer={<>
        <Button variant="secondary" onClick={onClose}>{t('common.cancel')}</Button>
        <Button type="submit" form="resource-form" loading={saving}>{t('common.save')}</Button>
      </>}>
      <form id="resource-form" onSubmit={save} className="space-y-5" noValidate>
        {formError && <Alert tone="error">{formError}</Alert>}
        {config.notice && <Alert tone="info">{config.notice}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          {config.fields.map((field) => (
            <div key={field.name} className={field.wide || field.type === 'textarea' || field.type === 'multiselect' ? 'sm:col-span-2' : ''}>
              <FieldControl field={field} value={state.values[field.name]} onChange={(v) => setValue(field.name, v)} error={errors[field.name]} />
            </div>
          ))}
        </div>

        {config.translationFields && (
          <section className="rounded-2xl border border-border">
            <div className="flex flex-wrap items-center gap-1 border-b border-border p-2" role="tablist">
              {LANGUAGES.map((l) => (
                <button key={l.code} type="button" role="tab" aria-selected={lang === l.code} onClick={() => setLang(l.code)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${lang === l.code ? 'bg-ink text-white' : 'text-ink-muted hover:bg-surface'}`}>
                  {l.label}
                  {state.translations[l.code]?.review_status && (
                    <Badge tone={REVIEW_TONES[state.translations[l.code].review_status]} className="ml-1.5">
                      {t(`manage.review.${state.translations[l.code].review_status}`)}</Badge>
                  )}
                </button>
              ))}
            </div>
            <div className="space-y-4 p-4">
              {config.translationFields.map((field) => (
                <Field key={field.name} label={field.label} hint={field.hint}>
                  {(p) => (field.type === 'textarea'
                    ? <Textarea {...p} rows={field.rows ?? 4} value={current[field.name] ?? ''} onChange={(e) => setTr(field.name, e.target.value)} />
                    : <Input {...p} value={current[field.name] ?? ''} onChange={(e) => setTr(field.name, e.target.value)} />)}
                </Field>
              ))}
              {config.hasOptions && (
                <OptionsEditor options={state.options} language={lang} t={t} error={errors.options}
                  onChange={(options) => setState((s) => ({ ...s, options }))} />
              )}
              <Field label={t('manage.review_status')} hint={t('manage.review_hint')}>
                {(p) => <Select {...p} value={current.review_status ?? 'draft'} onChange={(e) => setTr('review_status', e.target.value)}
                  options={['draft', 'in_review', 'approved'].map((s) => ({ value: s, label: t(`manage.review.${s}`) }))} />}
              </Field>
              {current.reviewed_at && <p className="text-xs text-ink-muted">{t('manage.reviewed_at', { date: new Date(current.reviewed_at).toLocaleString() })}</p>}
              {translationErrors && <Alert tone="error">{JSON.stringify(translationErrors)}</Alert>}
            </div>
          </section>
        )}

        {config.image && (
          <section className="rounded-2xl border border-border p-4">
            <p className="text-sm font-medium">{config.image.label}</p>
            {row ? (
              <div className="mt-3 flex items-center gap-4">
                {image ? <img src={image} alt="" className="size-24 rounded-xl border border-border object-contain" />
                  : <div className="flex size-24 items-center justify-center rounded-xl bg-surface text-slate-400"><ImagePlus className="size-8" /></div>}
                <label className="cursor-pointer">
                  <span className="inline-flex h-9 items-center rounded-xl border border-border bg-white px-3 text-sm font-semibold hover:bg-surface">
                    {uploading ? t('common.loading') : t('manage.upload')}
                  </span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={upload} disabled={uploading} />
                </label>
                <p className="text-xs text-ink-muted">{t('manage.image_rules')}</p>
              </div>
            ) : <p className="mt-1 text-xs text-ink-muted">{t('manage.image_after_save')}</p>}
          </section>
        )}
      </form>
    </Modal>
  )
}

export default function ResourceManager({ config }) {
  const { t } = useI18n()
  const toast = useToast()
  const toMessage = useErrorMessage()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({})
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const params = new URLSearchParams({ page: String(page), ...(query ? { search: query } : {}),
    ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '' && v != null)) })
  const list = useApi(`${config.endpoint}?${params}`)

  const rows = list.data?.results ?? []
  const count = list.data?.count ?? 0

  async function confirmDelete() {
    setBusy(true)
    try {
      await api.delete(`${config.endpoint}${deleting.id}/`)
      toast(t('manage.deleted'))
      setDeleting(null)
      list.reload()
    } catch (error) {
      toast(toMessage(error), 'error')
      setDeleting(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title={config.title} description={config.description}
        actions={config.readOnly ? null : <Button icon={Plus} onClick={() => setEditing('new')}>{t('manage.new_item', { name: config.singular })}</Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        {config.searchable !== false && (
          <form onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); setPage(1) }} className="relative min-w-60 flex-1 sm:max-w-sm" role="search">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('manage.search')} className="pl-9" aria-label={t('manage.search')} />
          </form>
        )}
        {config.filters?.map((filter) => (
          <FilterSelect key={filter.name} filter={filter} value={filters[filter.name] ?? ''}
            onChange={(value) => { setFilters((f) => ({ ...f, [filter.name]: value })); setPage(1) }} />
        ))}
      </div>

      {list.error && <ErrorState error={list.error} onRetry={list.reload} />}
      {list.loading && !list.data && <Spinner />}
      {list.data && !rows.length && <EmptyState title={t('manage.empty')}>{query ? t('manage.empty_search') : config.emptyText}</EmptyState>}
      {rows.length > 0 && (
        <Card padded={false} className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-ink-muted">
              <tr>
                {config.columns.map((column) => <th key={column.label} className="px-4 py-3 font-semibold">{column.label}</th>)}
                <th className="w-24 px-4 py-3"><span className="sr-only">{t('manage.actions')}</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-surface/60">
                  {config.columns.map((column) => <td key={column.label} className="px-4 py-3 align-top">{column.render(row)}</td>)}
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {!config.readOnly && (
                      <>
                        <button type="button" onClick={() => setEditing(row)} className="rounded-lg p-2 text-ink-muted hover:bg-white hover:text-ink"
                          aria-label={t('manage.edit')}><Pencil className="size-4" /></button>
                        {config.canDelete !== false && (
                          <button type="button" onClick={() => setDeleting(row)} className="rounded-lg p-2 text-ink-muted hover:bg-white hover:text-danger"
                            aria-label={t('common.delete')}><Trash2 className="size-4" /></button>
                        )}
                      </>
                    )}
                    {config.rowActions?.(row, list.reload)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {count > 20 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-ink-muted">{t('manage.count', { n: count })}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" icon={ChevronLeft} disabled={!list.data?.previous} onClick={() => setPage(page - 1)}>{t('common.previous')}</Button>
            <Button size="sm" variant="secondary" iconRight={ChevronRight} disabled={!list.data?.next} onClick={() => setPage(page + 1)}>{t('common.next')}</Button>
          </div>
        </div>
      )}

      {editing && (
        <Editor config={config} row={editing === 'new' ? null : editing} onClose={() => setEditing(null)}
          onSaved={(saved, created) => { list.reload(); setEditing(created && config.image ? saved : null) }} />
      )}
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} loading={busy} danger
        title={t('manage.delete_title')} confirmLabel={t('common.delete')}>
        {t('manage.delete_text')}
      </ConfirmDialog>
    </>
  )
}

function FilterSelect({ filter, value, onChange }) {
  const options = useOptions(filter.optionsFrom)
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} aria-label={filter.label} className="w-auto"
      placeholder={filter.label} options={filter.options ?? options} />
  )
}
