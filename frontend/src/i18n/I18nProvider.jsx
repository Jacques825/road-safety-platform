/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { setApiLanguage } from '../services/api'
import en from './locales/en'
import fr from './locales/fr'
import rw from './locales/rw'

/**
 * Interface translations. Educational CONTENT is translated in the
 * database; this file only covers buttons, menus and messages.
 *
 * t('dashboard.greeting', { name: 'Aline' }) looks the key up in the
 * active language, falls back to English, then to the key itself.
 */

export const LANGUAGES = [
  { code: 'rw', label: 'Ikinyarwanda', short: 'RW' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'fr', label: 'Français', short: 'FR' },
]
const DICTIONARIES = { en, fr, rw }
const STORAGE_KEY = 'rsp.language'

function lookup(dictionary, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dictionary)
}

function interpolate(text, values) {
  if (!values) return text
  return text.replace(/\{(\w+)\}/g, (match, name) => (values[name] ?? match))
}

function initialLanguage() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (DICTIONARIES[saved]) return saved
  const browser = (navigator.language || '').slice(0, 2)
  return DICTIONARIES[browser] && browser !== 'en' ? browser : 'rw'
}

const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(initialLanguage)
  setApiLanguage(language)

  useEffect(() => {
    document.documentElement.lang = language
    localStorage.setItem(STORAGE_KEY, language)
  }, [language])

  const t = useCallback((key, values) => {
    const text = lookup(DICTIONARIES[language], key) ?? lookup(en, key) ?? key
    return typeof text === 'string' ? interpolate(text, values) : text
  }, [language])

  const value = useMemo(() => ({ language, setLanguage: setLanguageState, t }), [language, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside <I18nProvider>')
  return context
}
