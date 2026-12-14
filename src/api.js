const BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export const token = {
  get: () => localStorage.getItem('tracklr_token'),
  set: (t) => localStorage.setItem('tracklr_token', t),
  clear: () => localStorage.removeItem('tracklr_token'),
}

async function send(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' } //accept json so laravel answers errors with json, not a redirect
  const t = token.get()
  if (t) headers.Authorization = `Bearer ${t}` //login and register go out without a token
  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  if (res.status === 401) {
    token.clear()
    throw new Error('Session expired. Please log in again.')
  }
  return res
}

async function req(path, options = {}) {
  const res = await send(path, options)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.message || 'Request failed')
  return body
}

function build_query(params) {
  const parts = []
  for (const key in params) {
    if (params[key] === '' || params[key] == null) continue //empty filter = don't filter by it
    parts.push(`${key}=${encodeURIComponent(params[key])}`)
  }
  if (parts.length === 0) return ''
  return '?' + parts.join('&')
}

export const api = {
  register: (d) => req('/api/register', { method: 'POST', body: JSON.stringify(d) }),
  login: (d) => req('/api/login', { method: 'POST', body: JSON.stringify(d) }),
  logout: () => req('/api/logout', { method: 'POST' }),
  me: () => req('/api/me'),

  stats: () => req('/api/stats'),

  companies: () => req('/api/companies'),
  createCompany: (d) => req('/api/companies', { method: 'POST', body: JSON.stringify(d) }),
  updateCompany: (id, d) => req(`/api/companies/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteCompany: (id) => req(`/api/companies/${id}`, { method: 'DELETE' }),

  applications: (filters = {}) => req(`/api/applications${build_query(filters)}`),
  createApplication: (d) => req('/api/applications', { method: 'POST', body: JSON.stringify(d) }),
  updateApplication: (id, d) => req(`/api/applications/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  updateStatus: (id, status) => req(`/api/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  addEvent: (id, note) => req(`/api/applications/${id}/events`, { method: 'POST', body: JSON.stringify({ note }) }),
  updateEvent: (id, eventId, note) => req(`/api/applications/${id}/events/${eventId}`, { method: 'PATCH', body: JSON.stringify({ note }) }),
  deleteEvent: (id, eventId) => req(`/api/applications/${id}/events/${eventId}`, { method: 'DELETE' }),
  deleteApplication: (id) => req(`/api/applications/${id}`, { method: 'DELETE' }),
  exportCSV: (filters = {}) => download_CSV(`/api/applications/export${build_query(filters)}`),
}

async function download_CSV(path) { //a plain link can't send the bearer token, so fetch it and save the blob
  const res = await send(path)
  if (!res.ok) throw new Error('Export failed')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(await res.blob())
  link.download = 'applications.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected', 'accepted']

export function state_of(status) { //the colour says only this: still waiting, it worked out, or it's over
  if (status === 'offer' || status === 'accepted') return 'won'
  if (status === 'rejected') return 'closed'
  return 'open'
}
