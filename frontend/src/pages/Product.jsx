import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, tsh } from '../api.js'
import { useT } from '../i18n.jsx'
import { useStore } from '../store.jsx'

export default function Product() {
  const { id } = useParams()
  const { t, lang } = useT()
  const { add } = useStore()
  const sw = lang === 'sw'
  const [p, setP] = useState(null)
  const [more, setMore] = useState([])
  const [err, setErr] = useState('')
  const [added, setAdded] = useState(false)
  useEffect(() => {
    setP(null); setErr(''); setAdded(false)
    api(`/products/${id}/`).then(setP).catch((e) => setErr(e.message))
    api('/products/', { auth: false }).then((d) => setMore(d.results.filter((x) => String(x.id) !== id).slice(0, 4))).catch(() => {})
  }, [id])
  if (err && !p) return <section><div className="w"><p className="err">{err}</p><Link className="back" to="/shop">{'\u2190'} {sw ? 'Rudi sokoni' : 'Back to Marketplace'}</Link></div></section>
  if (!p) return null
  return (
    <>
      <section><div className="w">
        <p style={{ marginBottom: 14 }}><Link className="back" to="/shop">{'\u2190'} {sw ? 'Rudi sokoni' : 'Back to Marketplace'}</Link></p>
        <div className="dir">
          <div className="pi pdimg">{p.image ? <img src={p.image} alt={p.name} /> : '\u{1F9F4}'}</div>
          <div>
            <h2>{p.name}</h2>
            <p className="lead" style={{ marginBottom: 16 }}>{p.description}</p>
            <h3 style={{ marginBottom: 6 }}>{p.old_price && <s style={{ color: 'var(--mut)', fontSize: 16, marginRight: 8 }}>{tsh(p.old_price)}</s>}{tsh(p.price)}</h3>
            <p className="lead" style={{ marginBottom: 18 }}>{t('stock')}: {p.stock}</p>
            <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn p" disabled={p.stock < 1 || p.status !== 'approved'} onClick={() => { add(p); setAdded(true) }}>{t('add')}</button>
              {added && <Link className="btn l" to="/cart">{t('cart')} {'\u2192'}</Link>}
            </p>
            {p.status !== 'approved' && <p className="lead" style={{ marginTop: 12 }}>{t('pending')}</p>}
          </div>
        </div>
      </div></section>
      {more.length > 0 && <section className="alt"><div className="w">
        <h2>{sw ? 'Bidhaa nyingine' : 'More products'}</h2>
        <div className="g4" style={{ marginTop: 22 }}>{more.map((m) => (
          <Link to={`/product/${m.id}`} className="prod" key={m.id}>
            <div className="pi">{m.image ? <img src={m.image} alt={m.name} /> : '\u{1F9F4}'}</div>
            <div className="pb"><h3>{m.name}</h3><div className="pr"><b>{tsh(m.price)}</b></div></div>
          </Link>
        ))}</div>
      </div></section>}
    </>
  )
}