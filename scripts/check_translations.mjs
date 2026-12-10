// Checks that every t() key used in frontend/src exists in en.js and that
// fr.js / rw.js use the same {placeholders} and "|" separators as English.
// Usage (from the frontend folder): node ../scripts/check_translations.mjs .
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const root = process.argv[2]
const load = async (l) => (await import(pathToFileURL(path.join(root, `src/i18n/locales/${l}.js`)).href)).default
const dicts = { en: await load('en'), fr: await load('fr'), rw: await load('rw') }
const get = (d, k) => k.split('.').reduce((n, p) => (n == null ? undefined : n[p]), d)
const keys = new Set()
const walk = (dir) => { for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
  const p = path.join(dir, f.name)
  if (f.isDirectory()) { if (f.name !== 'locales') walk(p) } else if (/\.(jsx?|mjs)$/.test(f.name)) {
    const src = fs.readFileSync(p, 'utf8')
    for (const m of src.matchAll(/\bt\(\s*'([a-z_.0-9]+)'/g)) keys.add(m[1])
    for (const m of src.matchAll(/'((?:dashboard|footer|legal_pages|manage)\.[a-z_.]+)'/g)) keys.add(m[1])
  } } }
walk(path.join(root, 'src'))
const expand = {
  'landing.modules': ['signs', 'rules', 'practice', 'exams'].flatMap((k) => [`${k}.title`, `${k}.text`]),
  'landing.benefits': ['lives', 'confidence', 'language', 'phone'].flatMap((k) => [`${k}.title`, `${k}.text`]),
  'landing.faq': ['official', 'languages', 'free', 'licensed', 'law', 'phone'].flatMap((k) => [`${k}.q`, `${k}.a`]),
  'landing.how': [1, 2, 3].flatMap((k) => [`step${k}.title`, `step${k}.text`]),
  'manage.legal_status': ['unverified', 'in_force', 'amended', 'repealed'],
  'manage.review': ['draft', 'in_review', 'approved'],
  'manage.roles': ['learner', 'instructor', 'admin'],
  'manage.sub_status': ['active', 'pending', 'expired', 'cancelled'],
  'practice': ['easy', 'medium', 'hard'],
  'subscription.status': ['active', 'pending', 'expired', 'cancelled', 'initiated', 'succeeded', 'failed', 'refunded'],
}
for (const [base, list] of Object.entries(expand)) list.forEach((k) => keys.add(`${base}.${k}`))
const missing = [...keys].filter((k) => typeof get(dicts.en, k) !== 'string')
console.log('keys used:', keys.size, '| missing in en:', missing.length ? missing : 'none')
// Placeholders must match between languages.
const flat = (o, pre = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[pre + k, v]] : flat(v, `${pre}${k}.`)))
for (const lang of ['fr', 'rw']) {
  const bad = flat(dicts[lang]).filter(([k, v]) => {
    const en = get(dicts.en, k); if (typeof en !== 'string') return true
    const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join()
    return vars(en) !== vars(v) || en.split('|').length !== v.split('|').length
  })
  const unused = flat(dicts.en).length - flat(dicts[lang]).length
  console.log(lang, 'mismatched or unknown:', bad.length ? bad.map(([k]) => k) : 'none', '| falls back to en for', unused, 'keys')
}
