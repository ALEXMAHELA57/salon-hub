import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, tsh } from '../api.js'
import { useT } from '../i18n.jsx'
import { useStore } from '../store.jsx'

export function Login() {
  const { t } = useT()
  const { login } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ username: '', password: '' })
  const [err, setErr] = useState('')
  const go = async (e) => { e.preventDefault(); try { await login(f.username, f.password); nav('/account') } catch (x) { setErr(x.message) } }
  return (
    <section><div className="w"><form className="card form narrow" onSubmit={go}>
      <h2>{t('login')}</h2>
      <label>{t('username')}<input required autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></label>
      <label>{t('password')}<input required type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      {err && <p className="err">{err}</p>}<button className="btn p">{t('login')}</button>
      <p><Link to="/register">{t('register')}</Link></p>
    </form></div></section>
  )
}

export function Register() {
  const { t } = useT()
  const { login } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ username: '', password: '', first_name: '', phone: '+255', role: 'customer' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const go = async (e) => {
    e.preventDefault(); setErr('')
    try { await api('/auth/register/', { method: 'POST', body: f, auth: false }); await login(f.username, f.password); nav('/account') }
    catch (x) { setErr(x.message) }
  }
  return (
    <section><div className="w"><form className="card form narrow" onSubmit={go}>
      <h2>{t('register')}</h2>
      <label>{t('first')}<input value={f.first_name} onChange={set('first_name')} /></label>
      <label>{t('username')}<input required value={f.username} onChange={set('username')} /></label>
      <label>{t('phone')}<input required value={f.phone} onChange={set('phone')} /></label>
      <label>{t('password')}<input required minLength={8} type="password" autoComplete="new-password" value={f.password} onChange={set('password')} /></label>
      <label>{t('role')}<select value={f.role} onChange={set('role')}>{['customer', 'professional', 'seller'].map((r) => <option key={r} value={r}>{t(r)}</option>)}</select></label>
      {err && <p className="err">{err}</p>}<button className="btn p">{t('register')}</button>
    </form></div></section>
  )
}

export function Account() {
  const { t } = useT()
  const { user, me } = useStore()
  const [bk, setBk] = useState([])
  const [od, setOd] = useState([])
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const load = () => { api('/bookings/').then((d) => setBk(d.results)); api('/orders/').then((d) => setOd(d.results)) }
  useEffect(load, [])
  const act = async (fn) => { try { setMsg((await fn()).detail || t('done')); load() } catch (e) { setMsg(e.message) } }
  const setStatus = (id, status) => act(() => api(`/bookings/${id}/`, { method: 'PATCH', body: { status } }))
  return (
    <section><div className="w">
      <h2>{user.first_name || user.username}</h2>
      <p className="lead">{user.role} · {user.phone}</p>
      {user.role !== 'customer' && <p style={{ margin: '12px 0' }}><Link className="btn l" to="/dashboard">{t('dashboard')}</Link></p>}
      {msg && <p className="ok">{msg}</p>}
      {user.phone_verified ? <p className="ok">✔ {t('verified')}</p> : (
        <div className="card form narrow" style={{ margin: '16px 0' }}><h3>{t('verify')}</h3>
          <button className="btn" onClick={() => act(() => api('/auth/otp/send/', { method: 'POST' }))}>{t('sendCode')}</button>
          <input placeholder={t('code')} value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn p" onClick={() => act(async () => { const r = await api('/auth/otp/verify/', { method: 'POST', body: { code } }); await me(); return r })}>{t('verify')}</button>
        </div>
      )}
      <h3 style={{ margin: '28px 0 12px' }}>{t('myBookings')}</h3>
      {!bk.length && <p>{t('empty')}</p>}
      {bk.map((b) => (
        <div className="sal" key={b.id}><b>#{b.id}</b><span>{new Date(b.scheduled_at).toLocaleString()}{b.at_home ? ' 🏠' : ''}</span><span className="t">{b.status}</span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            {b.customer !== user.id && b.status === 'pending' && <button className="add" onClick={() => setStatus(b.id, 'confirmed')}>{t('confirm')}</button>}
            {b.customer !== user.id && b.status === 'confirmed' && <button className="add" onClick={() => setStatus(b.id, 'completed')}>{t('complete')}</button>}
            {!['cancelled', 'completed'].includes(b.status) && <button className="add" onClick={() => setStatus(b.id, 'cancelled')}>{t('cancel')}</button>}</span></div>
      ))}
      <h3 style={{ margin: '28px 0 12px' }}>{t('myOrders')}</h3>
      {!od.length && <p>{t('empty')}</p>}
      {od.map((o) => <div className="sal" key={o.id}><b>#{o.id}</b><span>{o.lines.map((l) => `${l.product_name} ×${l.quantity}`).join(', ')}</span><span className="t">{tsh(o.total)} · {o.status}</span></div>)}
    </div></section>
  )
}