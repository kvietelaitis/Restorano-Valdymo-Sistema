/**
 * Thin fetch wrapper for the REST API.
 * - adds the JWT access token, transparently refreshes it once on 401 (refresh-token rotation)
 * - throws ApiError with the server's message and per-field errors
 */
const BASE = import.meta.env.VITE_API_URL ?? '/api'
const STORAGE_KEY = 'smukle.auth'

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || `Klaida (${status})`)
    this.status = status
    this.fieldErrors = Object.fromEntries((body?.errors ?? []).map((e) => [e.field, e.message]))
  }
}

// ---- token store (localStorage + subscribers) ----
let session = load()
const listeners = new Set()

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) } catch { return null }
}
export function getSession() { return session }
export function setSession(next) {
  session = next
  try {
    next ? localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) : localStorage.removeItem(STORAGE_KEY)
  } catch { /* storage unavailable */ }
  listeners.forEach((l) => l(session))
}
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) }

// Another tab logged in, refreshed or logged out: use its tokens (the old refresh token no longer works).
window.addEventListener('storage', (e) => {
  if (e.key !== STORAGE_KEY) return
  session = load()
  listeners.forEach((l) => l(session))
})

let refreshing = null
async function refreshTokens() {
  if (!session?.refreshToken) return false
  const sent = session.refreshToken
  refreshing ??= fetch(`${BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: sent }),
  })
    .then(async (r) => {
      if (!r.ok) {
        // Another tab may have refreshed a moment earlier and rotated our token: take its new one.
        const latest = load()
        if (latest?.refreshToken && latest.refreshToken !== sent) { session = latest; return true }
        setSession(null)
        return false
      }
      setSession(await r.json())
      return true
    })
    .catch(() => false)
    .finally(() => { refreshing = null })
  return refreshing
}

export async function api(path, { method = 'GET', body, retry = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (session?.accessToken) headers.Authorization = `Bearer ${session.accessToken}`

  let res
  try {
    res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError(0, { message: 'Nepavyko susisiekti su serveriu. Patikrinkite interneto ryšį.' })
  }

  if (res.status === 401 && retry && session?.refreshToken && !path.startsWith('/auth/')) {
    if (await refreshTokens()) return api(path, { method, body, retry: false })
  }
  if (res.status === 204) return null
  const data = res.headers.get('Content-Type')?.includes('json') ? await res.json() : null
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

// ---- endpoints ----
export const Auth = {
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }),
  register: (body) => api('/auth/register', { method: 'POST', body }),
  logout: (refreshToken) => api('/auth/logout', { method: 'POST', body: { refreshToken } }),
}
export const Restaurants = {
  list: () => api('/restaurants'),
  get: (id) => api(`/restaurants/${id}`),
  create: (b) => api('/restaurants', { method: 'POST', body: b }),
  update: (id, b) => api(`/restaurants/${id}`, { method: 'PUT', body: b }),
  remove: (id) => api(`/restaurants/${id}`, { method: 'DELETE' }),
}
export const MenuItems = {
  list: (rid) => api(`/restaurants/${rid}/menu-items`),
  create: (rid, b) => api(`/restaurants/${rid}/menu-items`, { method: 'POST', body: b }),
  update: (rid, id, b) => api(`/restaurants/${rid}/menu-items/${id}`, { method: 'PUT', body: b }),
  remove: (rid, id) => api(`/restaurants/${rid}/menu-items/${id}`, { method: 'DELETE' }),
}
export const Tables = {
  list: (rid) => api(`/restaurants/${rid}/tables`),
  orders: (rid, tid) => api(`/restaurants/${rid}/tables/${tid}/orders`),
  create: (rid, b) => api(`/restaurants/${rid}/tables`, { method: 'POST', body: b }),
  update: (rid, id, b) => api(`/restaurants/${rid}/tables/${id}`, { method: 'PUT', body: b }),
  remove: (rid, id) => api(`/restaurants/${rid}/tables/${id}`, { method: 'DELETE' }),
  saveLayout: (rid, tables) => api(`/restaurants/${rid}/tables/layout`, { method: 'PUT', body: { tables } }),
  resolveQr: (token) => api(`/qr/${encodeURIComponent(token)}`),
}
export const Orders = {
  list: (rid, status) => api(`/restaurants/${rid}/orders${status ? `?status=${status}` : ''}`),
  create: (rid, b) => api(`/restaurants/${rid}/orders`, { method: 'POST', body: b }),
  update: (rid, id, b) => api(`/restaurants/${rid}/orders/${id}`, { method: 'PUT', body: b }),
  remove: (rid, id) => api(`/restaurants/${rid}/orders/${id}`, { method: 'DELETE' }),
}

/** PUT needs the full order; keep everything except the fields being changed. */
export const orderUpdateBody = (o, changes) => ({
  tableNumber: o.tableNumber, customerName: o.customerName, note: o.note, status: o.status, ...changes,
})
