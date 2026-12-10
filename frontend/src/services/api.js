/**
 * The single place where the frontend talks to the Django API.
 *
 * - Sends cookies (session) with every request.
 * - Adds Django's CSRF token to unsafe requests (POST, PUT, PATCH, DELETE).
 * - Adds ?lang= so content comes back in the learner's language.
 * - Turns non-2xx responses into an ApiError the UI can show nicely.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

let currentLanguage = 'rw'
export function setApiLanguage(language) {
  currentLanguage = language
}

export class ApiError extends Error {
  constructor(status, data) {
    super(data?.detail ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.data = data
    this.code = data?.code ?? null
  }

  /** Field errors from DRF: { field: ["message", ...] } */
  get fieldErrors() {
    if (!this.data || typeof this.data !== 'object' || this.data.detail) return {}
    return this.data
  }
}

function readCookie(name) {
  const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.split('=')[1]) : null
}

function withLanguage(path) {
  const [base, query = ''] = path.split('?')
  const params = new URLSearchParams(query)
  if (!params.has('lang')) params.set('lang', currentLanguage)
  return `${base}?${params}`
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' }
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (!SAFE_METHODS.has(method)) {
    const csrfToken = readCookie('csrftoken')
    if (csrfToken) headers['X-CSRFToken'] = csrfToken
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${withLanguage(path)}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      credentials: 'include',
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, { detail: 'network', code: 'network' })
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, data)
  return data
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
}
