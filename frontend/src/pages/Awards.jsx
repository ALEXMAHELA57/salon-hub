import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import { useT } from '../i18n.jsx'
import { useStore } from '../store.jsx'

export default function Awards() {
  const { t } = useT()
  const { user } = useStore()
  const [sp] = useSearchParams()
  const [cats, setCats] = useState([])
  const [sel, setSel] = useState(null)
  const [noms, setNoms] = useState([])
  const [msg, setMsg] = useState({ type: '', text: '' })
  const panel = useRef(null)

  useEffect(() => {
    api('/categories/', { auth: false }).then((d) => {
      setCats(d.results)
      setSel(d.results.find((x) => String(x.id) === sp.get('c')) || d.results[0] || null)
    }).catch((e) => setMsg({ type: 'err', text: e.message }))
  }, [])
  const loadNoms = (c) => api(`/nominees/?category=${c.id}`, { auth: false }).then((d) => setNoms(d.results)).catch(() => setNoms([]))
  useEffect(() => { if (sel) loadNoms(sel) }, [sel])

  const pick = (c) => {
    setSel(c); setMsg({ type: '', text: '' })
    setTimeout(() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }
  const vote = async (n) => {
    try { await api('/votes/', { method: 'POST', body: { nominee: n.id } }); setMsg({ type: 'ok', text: t('done') }); loadNoms(sel) }
    catch (e) { setMsg({ type: 'err', text: e.message }) }
  }
  return (
    <section className="awards"><div className="w">
      <h2>{t('awards')}</h2>
      <div className="g4" style={{ marginTop: 22 }}>
        {cats.map((c) => (
          <div className={'aw' + (sel && sel.id === c.id ? ' on' : '')} key={c.id}>
            <i>{'\u{1F3C6}'}</i><h3>{c.name} {c.year}</h3><p>{c.nominee_count} {t('nominees')}</p>
            <button className="btn" onClick={() => pick(c)}>{t('nominees')}</button>
          </div>
        ))}
      </div>
      {sel && <div ref={panel} style={{ marginTop: 36, scrollMarginTop: 90 }}>
        <h3 style={{ marginBottom: 14 }}>{sel.name} {sel.year}</h3>
        {msg.text && <p className={msg.type}>{msg.text} {msg.type === 'err' && user && !user.phone_verified && <Link to="/account" style={{ textDecoration: 'underline' }}>{t('verify')}</Link>}</p>}
        {!noms.length && <p>{t('empty')}</p>}
        {noms.map((n) => (
          <div className="sal" key={n.id}><b>{n.name}</b>
            {n.vote_count !== null && <span className="t">{n.vote_count} {t('votes')}</span>}
            <button className="add" style={{ marginLeft: 'auto' }} disabled={!sel.is_open || !user} onClick={() => vote(n)}>{sel.is_open ? t('vote') : t('closed')}</button></div>
        ))}
        {!user && <p><Link to="/login" style={{ textDecoration: 'underline' }}>{t('loginFirst')}</Link></p>}
      </div>}
    </div></section>
  )
}