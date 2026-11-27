import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import { useT } from '../i18n.jsx'

function useList(path) {
  const [rows, setRows] = useState([])
  const [err, setErr] = useState('')
  useEffect(() => { api(path, { auth: false }).then((d) => setRows(d.results)).catch((e) => setErr(e.message)) }, [path])
  return [rows, err]
}

export function Events() {
  const { t } = useT()
  const [rows, err] = useList('/events/')
  return (
    <section className="alt"><div className="w">
      <h2>{t('evT')}</h2>{err && <p className="err">{err}</p>}{!rows.length && !err && <p className="lead">{t('empty')}</p>}
      <div className="g3">{rows.map((e) => {
        const d = new Date(e.date)
        return <div className="ev" key={e.id}><div className="dt">{d.getDate()}<small>{d.toLocaleString('en', { month: 'short' }).toUpperCase()}</small></div>
          <div><h3>{e.title}</h3><p>{'\u{1F4CD}'} {e.venue}</p><p>{e.description}</p></div></div>
      })}</div>
    </div></section>
  )
}

export function Articles() {
  const { t } = useT()
  const [sp] = useSearchParams()
  const [rows, err] = useList('/articles/')
  const [open, setOpen] = useState(sp.get('open') ? +sp.get('open') : null)
  return (
    <section><div className="w">
      <h2>{t('artT')}</h2>{err && <p className="err">{err}</p>}{!rows.length && !err && <p className="lead">{t('empty')}</p>}
      <div className="g3">{rows.map((a) => (
        <div className="art" key={a.id} style={open === a.id ? { borderColor: 'var(--olive)' } : undefined}>
          <span className="tag">{a.category.toUpperCase()}</span><h3>{a.title}</h3>
          <p>{a.author_name} {'\u00B7'} {new Date(a.created).toLocaleDateString()}</p>
          {open === a.id && <p style={{ marginTop: 10, whiteSpace: 'pre-wrap', color: 'var(--ink)' }}>{a.body}</p>}
          <button className="add" style={{ marginTop: 12 }} onClick={() => setOpen(open === a.id ? null : a.id)}>{open === a.id ? '\u2212' : '+'}</button></div>
      ))}</div>
    </div></section>
  )
}