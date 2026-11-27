import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { useT } from '../i18n.jsx'
import { useStore } from '../store.jsx'

const Spinner = () => <span className="spin" aria-hidden="true" />

const NAME_RE = /^[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF][A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF' -]{1,39}$/
const USER_RE = /^[A-Za-z][A-Za-z0-9._]{2,29}$/
const RULES = [
  ['at least 9 characters', (p) => p.length >= 9],
  ['a lowercase letter', (p) => /[a-z]/.test(p)],
  ['a capital letter', (p) => /[A-Z]/.test(p)],
  ['a number', (p) => /[0-9]/.test(p)],
  ['a special character', (p) => /[^A-Za-z0-9]/.test(p)],
]
// One short sentence naming only what is missing (the full list is never shown).
function pwMessage(p) {
  const m = RULES.filter(([, ok]) => !ok(p)).map(([label]) => label)
  if (!m.length) return ''
  return 'Password needs ' + (m.length > 1 ? m.slice(0, -1).join(', ') + ' and ' + m[m.length - 1] : m[0]) + '.'
}
const phoneOk = (v) => { const p = v.replace(/[\s\-().]/g, ''); return /^\+[1-9]\d{7,14}$/.test(p) || /^0\d{9}$/.test(p) || /^255\d{9}$/.test(p) }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function checkRegister(f) {
  const e = {}
  const fn = f.first_name.trim(), ln = f.last_name.trim(), un = f.username.trim(), em = f.email.trim(), ph = f.phone.trim()
  if (!fn) e.first_name = 'Please enter your first name.'
  else if (!NAME_RE.test(fn)) e.first_name = 'Please enter a valid first name.'
  if (!ln) e.last_name = 'Please enter your last name.'
  else if (!NAME_RE.test(ln)) e.last_name = 'Please enter a valid last name.'
  if (!un) e.username = 'Please choose a username.'
  else if (!USER_RE.test(un)) e.username = 'Use 3 to 30 letters, numbers, dots or underscores, starting with a letter.'
  if (!em) e.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(em)) e.email = 'Please enter a valid email address.'
  if (!ph) e.phone = 'Please enter your phone number.'
  else if (!phoneOk(ph)) e.phone = 'Please enter a valid phone number.'
  if (!f.password) e.password = 'Please enter a password.'
  else { const m = pwMessage(f.password); if (m) e.password = m }
  return e
}

function useForm(initial, check) {
  const [f, setF] = useState(initial)
  const [touched, setTouched] = useState({})
  const [server, setServer] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const errs = check(f)
  const shown = (k) => ((touched[k] || submitted) ? (errs[k] || (server[k] || '')) : '')
  const bind = (k) => ({
    name: k,
    value: f[k],
    className: shown(k) ? 'bad' : '',
    'aria-invalid': shown(k) ? 'true' : undefined,
    onChange: (e) => { setF({ ...f, [k]: e.target.value }); if (server[k]) setServer({ ...server, [k]: '' }) },
    onBlur: () => setTouched({ ...touched, [k]: true }),
  })
  return { f, errs, shown, bind, setServer, setSubmitted }
}
const focusField = (k) => { const el = document.querySelector('[name="' + k + '"]'); if (el) el.focus() }
const Err = ({ msg }) => (msg ? <span className="fe" role="alert"><i aria-hidden="true">!</i><span>{msg}</span></span> : null)

export function Login() {
  const { t } = useT()
  const { login } = useStore()
  const nav = useNavigate()
  const loc = useLocation()
  const form = useForm({ username: (loc.state && loc.state.username) || '', password: '' }, (f) => {
    const e = {}
    if (!f.username.trim()) e.username = 'Please enter your username.'
    if (!f.password) e.password = 'Please enter your password.'
    return e
  })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const go = async (e) => {
    e.preventDefault()
    if (busy) return
    form.setSubmitted(true)
    const keys = Object.keys(form.errs)
    if (keys.length) { setErr(''); focusField(keys[0]); return }
    setErr(''); setBusy(true)
    try { await login(form.f.username.trim(), form.f.password); nav('/account') }
    catch (x) {
      // One generic message on purpose: it must not reveal whether the username exists.
      setErr(x.status === 401 ? 'Incorrect username or password.'
        : x.status === 429 ? 'Too many attempts. Please wait a minute and try again.'
        : x.message)
      setBusy(false)
    }
  }
  return (
    <section><div className="w"><form className="card form narrow" onSubmit={go} noValidate>
      <h2>{t('login')}</h2>
      {loc.state && loc.state.notice && <p className="ok">{loc.state.notice}</p>}
      <label>{t('username')}<input autoComplete="username" {...form.bind('username')} /><Err msg={form.shown('username')} /></label>
      <label>{t('password')}<input type={show ? 'text' : 'password'} autoComplete="current-password" {...form.bind('password')} /><Err msg={form.shown('password')} /></label>
      <label className="showpw"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>
      {err && <div className="alert" role="alert"><i aria-hidden="true">!</i><span>{err}</span></div>}
      <button className="btn p" disabled={busy}>{busy ? <><Spinner /> Signing in...</> : t('login')}</button>
      <p>No account yet? <Link to="/register" style={{ textDecoration: 'underline' }}>{t('register')}</Link></p>
    </form></div></section>
  )
}

export function Register() {
  const { t } = useT()
  const nav = useNavigate()
  const form = useForm({ first_name: '', last_name: '', username: '', email: '', phone: '', password: '', role: 'customer' }, checkRegister)
  const { f } = form
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const go = async (e) => {
    e.preventDefault()
    if (busy) return
    form.setSubmitted(true)
    const keys = Object.keys(form.errs)
    if (keys.length) { setErr(''); focusField(keys[0]); return }
    setErr(''); setBusy(true)
    try {
      const body = { ...f, first_name: f.first_name.trim(), last_name: f.last_name.trim(), username: f.username.trim(), email: f.email.trim(), phone: f.phone.trim() }
      await api('/auth/register/', { method: 'POST', body, auth: false })
      // Send the new user to the login page (no automatic login).
      nav('/login', { state: { username: body.username, notice: 'Account created. Please log in to continue.' } })
    } catch (x) {
      const fields = ['first_name', 'last_name', 'username', 'email', 'phone', 'password']
      const data = x.data && typeof x.data === 'object' ? x.data : null
      const mapped = {}
      if (data) fields.forEach((k) => { if (data[k]) mapped[k] = [].concat(data[k]).join(' ') })
      if (Object.keys(mapped).length) {
        form.setServer(mapped)
        setErr('')
        focusField(Object.keys(mapped)[0])
      } else setErr(x.status === 429 ? 'Too many sign-ups from this connection. Please try again later.' : x.message)
      setBusy(false)
    }
  }
  return (
    <section><div className="w"><form className="card form narrow" onSubmit={go} noValidate>
      <h2>{t('register')}</h2>
      <label>First name<input placeholder="e.g. Amina" autoComplete="given-name" {...form.bind('first_name')} /><Err msg={form.shown('first_name')} /></label>
      <label>Last name<input placeholder="e.g. Mushi" autoComplete="family-name" {...form.bind('last_name')} /><Err msg={form.shown('last_name')} /></label>
      <label>{t('username')}<input placeholder="e.g. amina_m" autoComplete="username" {...form.bind('username')} /><Err msg={form.shown('username')} /></label>
      <label>Email<input type="email" inputMode="email" placeholder="e.g. amina@example.com" autoComplete="email" {...form.bind('email')} /><Err msg={form.shown('email')} /></label>
      <label>{t('phone')}<input type="tel" inputMode="tel" placeholder="e.g. 0712 345 678" autoComplete="tel" {...form.bind('phone')} /><Err msg={form.shown('phone')} /></label>
      <label>{t('password')}<input type={show ? 'text' : 'password'} autoComplete="new-password" {...form.bind('password')} /><Err msg={form.shown('password')} /></label>
      <label className="showpw"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>
      <label>{t('role')}<select name="role" value={f.role} onChange={form.bind('role').onChange}>{['customer', 'professional', 'seller'].map((r) => <option key={r} value={r}>{t(r)}</option>)}</select></label>
      {err && <div className="alert" role="alert"><i aria-hidden="true">!</i><span>{err}</span></div>}
      <button className="btn p" disabled={busy}>{busy ? <><Spinner /> Creating account...</> : t('register')}</button>
      <p>Already have an account? <Link to="/login" style={{ textDecoration: 'underline' }}>{t('login')}</Link></p>
    </form></div></section>
  )
}