//region config
const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '') //paths below already start with '/'
const TOKEN_KEY = 'tracklr_token' //changing the key would log out everyone who is already logged in

export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected', 'accepted'] //same order as the API
//endregion

//region token
//I keep the token in localStorage so a page refresh doesn't log you out
export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}
//endregion

//region requests
async function request(method, path, data) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const options = { method, headers }
  if (data !== undefined) options.body = JSON.stringify(data)

  const res = await fetch(API_URL + path, options)
  if (res.status === 401) {
    clearToken() //token expired or was revoked, the next refresh shows the login form
    throw new Error('Session expired. Please log in again.')
  }

  let body = {}
  try {
    body = await res.json()
  } catch {
    //some responses have no body, that's fine
  }
  if (!res.ok) throw new Error(body.message || 'Request failed') //laravel puts the error text in message
  return body
}

function applicationsPath(filters) {
  const params = new URLSearchParams()
  for (const key in filters) {
    if (filters[key] !== '') params.append(key, filters[key]) //empty = don't filter by it
  }
  const query = params.toString()
  if (query === '') return '/api/applications'
  return '/api/applications?' + query
}

export const api = {
  register: (data) => request('POST', '/api/register', data),
  login: (data) => request('POST', '/api/login', data),
  logout: () => request('POST', '/api/logout'),
  me: () => request('GET', '/api/me'),

  stats: () => request('GET', '/api/stats'),

  companies: () => request('GET', '/api/companies'),
  createCompany: (data) => request('POST', '/api/companies', data),
  deleteCompany: (id) => request('DELETE', `/api/companies/${id}`),

  applications: (filters) => request('GET', applicationsPath(filters)),
  createApplication: (data) => request('POST', '/api/applications', data),
  deleteApplication: (id) => request('DELETE', `/api/applications/${id}`),
  updateStatus: (id, status) => request('PATCH', `/api/applications/${id}/status`, { status }),

  addEvent: (id, note) => request('POST', `/api/applications/${id}/events`, { note }),
  updateEvent: (id, eventId, note) =>
    request('PATCH', `/api/applications/${id}/events/${eventId}`, { note }),
  deleteEvent: (id, eventId) => request('DELETE', `/api/applications/${id}/events/${eventId}`),
}
//endregion
