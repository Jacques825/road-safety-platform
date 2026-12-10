import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api'
import { useI18n } from '../i18n/I18nProvider'

/**
 * Load data from a GET endpoint.
 *   const { data, error, loading, reload } = useApi('/courses/')
 * Pass null as the path to skip loading. Reloads when the path or the
 * interface language changes (content comes back translated).
 */
export function useApi(path) {
  const { language } = useI18n()
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(path) })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!path) return undefined
    const controller = new AbortController()
    setState((previous) => ({ ...previous, loading: true, error: null }))
    api
      .get(path, { signal: controller.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, error, loading: false })
      })
    return () => controller.abort()
  }, [path, language, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const setData = useCallback((update) => setState((s) => ({
    ...s, data: typeof update === 'function' ? update(s.data) : update,
  })), [])
  return { ...state, reload, setData }
}
