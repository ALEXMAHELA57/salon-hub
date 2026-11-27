const BASE = import.meta.env.VITE_API_URL || ''
const KEY = 'sh_tokens'
let tokens = null
try { tokens = JSON.parse(localStorage.getItem(KEY)) } catch {}

export const getTokens = () => tokens
export function setTokens(t) {
  tokens = t
  try { t ? localStorage.setItem(KEY, JSON.stringify(t)) : localStorage.removeItem(KEY) } catch {}
}
export function checkImage(f) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return 'Use a JPG, PNG or WebP image.'
  if (f.size > 2 * 1024 * 1024) return 'Image must be 2 MB or smaller.'
  return ''
}
export const tsh = (n) => 'TSh ' + Number(n).toLocaleString('en-US')

function message(d) {
  if (!d) return 'Something went wrong. Please try again.'
  if (typeof d === 'string') return d
  if (d.detail) return d.detail
  const v = Object.entries(d)[0]
  return v ? Object.values(d).flat().join(' ') : 'Request failed.'
}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  const form = body instanceof FormData
  if (body && !form) headers['Content-Type'] = 'application/json'
  if (auth && tokens?.access) headers.Authorization = 'Bearer ' + tokens.access
  return fetch(BASE + '/api' + path, { method, headers, body: body && (form ? body : JSON.stringify(body)) })
}

export async function api(path, opts = {}) {
  let r
  try { r = await send(path, opts) } catch { const e = new Error('Cannot reach the server right now. It may be waking up, so please wait a few seconds and try again.'); e.status = 0; throw e }
  if (r.status === 401 && tokens?.refresh && opts.auth !== false) {
    const rr = await send('/auth/token/refresh/', { method: 'POST', body: { refresh: tokens.refresh }, auth: false })
    if (rr.ok) {
      setTokens({ ...tokens, ...(await rr.json()) })
      r = await send(path, opts)
    } else setTokens(null)
  }
  const data = await r.json().catch(() => null)
  if (!r.ok) { const err = new Error(message(data)); err.status = r.status; err.data = data; throw err }
  return data
}