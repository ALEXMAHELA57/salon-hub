import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, tsh } from '../api.js'
import { useT } from '../i18n.jsx'
import { useStore } from '../store.jsx'

export default function Salon() {
  const { id } = useParams()
  const { t, lang } = useT()
  const { user } = useStore()
  const [s, setS] = useState(null)
  const [others, setOthers] = useState([])
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')
  const [f, setF] = useState({ service: '', scheduled_at: '', at_home: false, address: '', note: '' })
  useEffect(() => {
    setS(null); setErr(''); setOk('')
    api(`/salons/${id}/`).then(setS).catch((e) => setErr(e.message))
    api('/salons/', { auth: false }).then((d) => setOthers(d.results.filter((x) => String(x.id) !== id).slice(0, 3))).catch(() => {})
  }, [id])
  if (err && !s) return <section><div className="w"><p className="err">{err}</p><Link className="back" to="/directory">{'\u2190'} {t('directory')}</Link></div></section>
  if (!s) return null
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setOk('')
    try {
      await api('/bookings/', { method: 'POST', body: { ...f, salon: s.id, service: +f.service, scheduled_at: new Date(f.scheduled_at).toISOString() } })
      setOk(t('done'))
    } catch (x) { setErr(x.message) }
  }
  return (
    <>
      <section><div className="w dir">
        <div>
          <p style={{ marginBottom: 10 }}><Link to="/directory" className="back">{'\u2190'} {t('directory')}</Link></p>
          {s.logo && <img className="thumb" style={{ width: 88, height: 88, marginBottom: 12 }} src={s.logo} alt="" />}
          <h2>{s.name}</h2>
          <p className="lead">{s.business_type} {'\u00B7'} {s.address} {s.city}, {s.country}<br />{'\u{1F4DE}'} {s.phone}</p>
          <p style={{ margin: '14px 0' }}>{s.description}</p>
          {s.services.map((v) => <div className="sal" key={v.id}><b>{v.name}</b><span className="t">{tsh(v.price)} {'\u00B7'} {v.duration_minutes} min</span></div>)}
        </div>
        <form className="card form" onSubmit={submit}>
          <h3>{t('bookT')}</h3>
          {!user ? <p><Link to="/login">{t('loginFirst')}</Link></p> : <>
            <label>{t('service')}<select required value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}><option value="" />{s.services.map((v) => <option key={v.id} value={v.id}>{v.name} - {tsh(v.price)}</option>)}</select></label>
            <label>{t('when')}<input type="datetime-local" required value={f.scheduled_at} onChange={(e) => setF({ ...f, scheduled_at: e.target.value })} /></label>
            <label className="chk"><input type="checkbox" checked={f.at_home} onChange={(e) => setF({ ...f, at_home: e.target.checked })} /> {t('atHome')}</label>
            {f.at_home && <label>{t('address')}<input required value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></label>}
            <label>{t('note')}<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
            {err && <p className="err">{err}</p>}{ok && <><p className="ok">{ok}</p><Link className="btn l" to="/account">{t('myBookings')} {'\u2192'}</Link></>}
            <button className="btn p">{t('book')}</button>
          </>}
        </form>
      </div></section>
      {others.length > 0 && <section className="alt"><div className="w">
        <h2>{lang === 'sw' ? 'Saluni nyingine' : 'Other salons'}</h2>
        <div className="g3" style={{ marginTop: 22 }}>{others.map((o) => (
          <Link key={o.id} to={`/salon/${o.id}`} className="eco">
            {o.logo ? <img className="thumb" src={o.logo} alt="" /> : <div className="ic">{o.name[0]}</div>}<h3>{o.name}</h3><p>{o.business_type} {'\u00B7'} {o.city}, {o.country}</p>
          </Link>
        ))}</div>
      </div></section>}
    </>
  )
}