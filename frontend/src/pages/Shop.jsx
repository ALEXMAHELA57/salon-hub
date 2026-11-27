import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, tsh } from '../api.js'
import { useT } from '../i18n.jsx'
import { useStore } from '../store.jsx'

export function Shop() {
  const { t } = useT()
  const { add } = useStore()
  const [rows, setRows] = useState([])
  const [q, setQ] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => {
    const id = setTimeout(() => api(`/products/?search=${encodeURIComponent(q)}`).then((d) => setRows(d.results)).catch((e) => setErr(e.message)), 250)
    return () => clearTimeout(id)
  }, [q])
  return (
    <section><div className="w">
      <h2>{t('shop')}</h2>
      <div className="row"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} /></div>
      {err && <p className="err">{err}</p>}
      {!rows.length && !err && <p className="lead">{t('empty')}</p>}
      <div className="g4">
        {rows.map((p) => (
          <Link to={`/product/${p.id}`} className="prod" key={p.id}>
            <div className="pi">{p.image ? <img src={p.image} alt={p.name} /> : '\u{1F9F4}'}</div>
            <div className="pb"><h3>{p.name}</h3><p>{p.description}</p>
              <div className="pr"><span>{p.old_price && <s>{tsh(p.old_price)}</s>}<b>{tsh(p.price)}</b></span>
                <button className="add" disabled={p.stock < 1 || p.status !== 'approved'} onClick={(e) => { e.preventDefault(); add(p) }}>{t('add')}</button></div></div>
          </Link>
        ))}
      </div>
    </div></section>
  )
}

export function Cart() {
  const { t } = useT()
  const { cart, setQty, remove, clear, user } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ shipping_address: '', phone: user?.phone || '' })
  const [err, setErr] = useState('')
  const [res, setRes] = useState(null)
  const total = cart.reduce((n, i) => n + i.price * i.qty, 0)
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    try {
      setRes(await api('/orders/', { method: 'POST', body: { ...f, items: cart.map((i) => ({ product: i.id, quantity: i.qty })) } }))
      clear()
    } catch (x) { setErr(x.message) }
  }
  if (res) return <section><div className="w"><h2>#{res.id}</h2><p className="ok">{t('done')} {tsh(res.total)}</p><p className="lead">{res.payment?.message}</p><button className="btn" onClick={() => nav('/account')}>{t('account')}</button></div></section>
  return (
    <section><div className="w">
      <h2>{t('cart')}</h2>
      {!cart.length ? <><p className="lead" style={{ marginBottom: 16 }}>{t('empty')}</p><Link className="btn p" to="/shop">{t('shop')} {'\u2192'}</Link></> : <>
        {cart.map((i) => (
          <div className="sal" key={i.id}><Link to={`/product/${i.id}`}><b>{i.name}</b></Link>
            <input type="number" min="1" max="50" value={i.qty} onChange={(e) => setQty(i.id, +e.target.value)} style={{ width: 70, marginLeft: 'auto' }} />
            <span className="t">{tsh(i.price * i.qty)}</span><button className="add" onClick={() => remove(i.id)}>{'\u2715'}</button></div>
        ))}
        <h3 style={{ margin: '18px 0' }}>{t('total')}: {tsh(total)}</h3>
        {!user ? <Link className="btn p" to="/login">{t('loginFirst')}</Link> : (
          <form className="form card" onSubmit={submit} style={{ maxWidth: 480 }}>
            <label>{t('address')}<input required value={f.shipping_address} onChange={(e) => setF({ ...f, shipping_address: e.target.value })} /></label>
            <label>{t('phone')}<input required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
            {err && <p className="err">{err}</p>}<button className="btn p">{t('checkout')}</button>
          </form>
        )}
      </>}
    </div></section>
  )
}