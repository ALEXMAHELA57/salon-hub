import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import { useT } from '../i18n.jsx'

export const TYPES = ['barbershop', 'salon', 'spa', 'nails', 'makeup', 'braiding', 'academy']

export default function Directory() {
  const { t } = useT()
  const [sp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') || '')
  const [type, setType] = useState(sp.get('type') || '')
  const [rows, setRows] = useState([])
  const [err, setErr] = useState('')
  useEffect(() => {
    const id = setTimeout(() => api(`/salons/?search=${encodeURIComponent(q)}&business_type=${type}`).then((d) => { setRows(d.results); setErr('') }).catch((e) => setErr(e.message)), 250)
    return () => clearTimeout(id)
  }, [q, type])
  return (
    <section><div className="w">
      <h2>{t('directory')}</h2>
      <div className="row">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} />
        <select value={type} onChange={(e) => setType(e.target.value)}><option value="">{t('all')}</option>{TYPES.map((x) => <option key={x}>{x}</option>)}</select>
      </div>
      {err && <p className="err">{err}</p>}
      {!rows.length && !err && <p className="lead">{t('empty')}</p>}
      <div className="g3">
        {rows.map((s) => (
          <Link key={s.id} to={`/salon/${s.id}`} className="eco">
            {s.logo ? <img className="thumb" src={s.logo} alt="" /> : <div className="ic">{s.name[0]}</div>}<h3>{s.name}</h3>
            <p>{s.business_type} · {s.city}, {s.country}</p>
            {s.status !== 'approved' && <small>{t('pending')}</small>}
          </Link>
        ))}
      </div>
    </div></section>
  )
}