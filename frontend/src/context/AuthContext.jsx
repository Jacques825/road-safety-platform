/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import { ApiError, api } from '../services/api'

/**
 * Who is signed in. On start-up we ask Django for a CSRF cookie and then
 * for /auth/me/. A 403 there simply means "nobody is signed in".
 */
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { language, setLanguage } = useI18n()
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  const adopt = useCallback((account) => {
    setUser(account)
    if (account?.preferred_language) setLanguage(account.preferred_language)
    return account
  }, [setLanguage])

  const refresh = useCallback(async () => {
    try {
      return adopt(await api.get('/auth/me/'))
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) setUser(null)
      else throw error
      return null
    }
  }, [adopt])

  useEffect(() => {
    api.get('/auth/csrf/')
      .catch(() => null)
      .then(() => refresh())
      .catch(() => null)
      .finally(() => setReady(true))
  }, [refresh])

  const login = useCallback(async (email, password) => {
    const account = adopt(await api.post('/auth/login/', { email, password }))
    await api.get('/auth/csrf/') // Django rotates the CSRF token on login
    return account
  }, [adopt])

  const register = useCallback(async (payload) => {
    const account = adopt(await api.post('/auth/register/', payload))
    await api.get('/auth/csrf/')
    return account
  }, [adopt])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout/')
    } finally {
      setUser(null)
      await api.get('/auth/csrf/').catch(() => null)
    }
  }, [])

  const updateProfile = useCallback(async (changes) => adopt(await api.patch('/auth/me/', changes)), [adopt])

  // Remember the language choice on the account too.
  useEffect(() => {
    if (user && user.preferred_language !== language) {
      api.patch('/auth/me/', { preferred_language: language })
        .then((account) => setUser(account))
        .catch(() => null)
    }
  }, [language, user])

  const value = useMemo(() => ({
    user, ready, login, register, logout, refresh, updateProfile,
    isInstructor: user?.role === 'instructor' || user?.role === 'admin',
    isAdmin: user?.role === 'admin',
  }), [user, ready, login, register, logout, refresh, updateProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
