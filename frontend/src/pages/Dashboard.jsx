import { useEffect, useState } from 'react'
import { api, checkImage, tsh } from '../api.js'
import { useT } from '../i18n.jsx'
import { useStore } from '../store.jsx'
import { TYPES } from './Directory.jsx'

const PICK = 'image/jpeg,image/png,image/webp'

// Send JSON, or multipart when a file is attached.
function payload(obj, file, field) {
  if (!file) return obj
  const f = new FormData()
  Object.entries(obj).forEach(([k, v]) => f.append(k, v))
  f.append(field, file)
  return f
}

function Pick({ label, onFile }) {
  const { t } = useT()
  return <label>{label}<input type="file" accept={PICK} onChange={(e) => onFile(e.target.files[0] || null)} /><small>{t('imgHelp')}</small></label>
}

export default function Dashboard() {
  const { t } = useT()
  const { user } = useStore()
  const [salons, setSalons] = useState([])
  const [prods, setProds] = useState([])
  const [msg, setMsg] = useState('')
  const [s, setS] = useState({ name: '', business_type: 'salon', city: '', address: '', phone: user.phone || '', description: '' })
  const [logo, setLogo] = useState(null)
  const [v, setV] = useState({ salon: '', name: '', price: '', duration_minutes: 30 })
  const [p, setP] = useState({ name: '', description: '', price: '', stock: 1 })
  const [img, setImg] = useState(null)
  const load = () => {
    if (user.role === 'professional') api('/salons/').then((d) => setSalons(d.results.filter((x) => x.owner === user.id)))
    if (user.role === 'seller') api('/products/').then((d) => setProds(d.results.filter((x) => x.seller === user.id)))
  }
  useEffect(load, [])

  const create = (path, obj, reset, file, field) => async (e) => {
    e.preventDefault()
    const bad = file && checkImage(file)
    if (bad) return setMsg(bad)
    try { await api(path, { method: 'POST', body: payload(obj, file, field) }); setMsg(t('saved')); reset(); load() } catch (x) { setMsg(x.message) }
  }
  // Only the account that owns a salon / product can replace its picture (enforced by the API too).
  const change = (path, field) => async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const bad = checkImage(file)
    if (bad) return setMsg(bad)
    const f = new FormData(); f.append(field, file)
    try { await api(path, { method: 'PATCH', body: f }); setMsg(t('saved')); load() } catch (x) { setMsg(x.message) }
  }
  const Change = ({ path, field }) => <label className="add">{t('changePhoto')}<input className="hidden-input" type="file" accept={PICK} onChange={change(path, field)} /></label>

  return (
    <section><div className="w">
      <h2>{t('dashboard')}</h2>{msg && <p className="ok">{msg}</p>}
      {user.role === 'professional' && <div className="dir">
        <form className="card form" onSubmit={create('/salons/', s, () => { setS({ ...s, name: '', description: '' }); setLogo(null) }, logo, 'logo')}>
          <h3>{t('regSalon')}</h3><p className="lead">{t('free')}</p>
          <label>{t('name')}<input required value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} /></label>
          <label>{t('type')}<select value={s.business_type} onChange={(e) => setS({ ...s, business_type: e.target.value })}>{TYPES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label>{t('city')}<input required value={s.city} onChange={(e) => setS({ ...s, city: e.target.value })} /></label>
          <label>{t('address')}<input value={s.address} onChange={(e) => setS({ ...s, address: e.target.value })} /></label>
          <label>{t('phone')}<input required value={s.phone} onChange={(e) => setS({ ...s, phone: e.target.value })} /></label>
          <label>{t('desc')}<input value={s.description} onChange={(e) => setS({ ...s, description: e.target.value })} /></label>
          <Pick label={t('logo')} onFile={setLogo} />
          <button className="btn p">{t('save')}</button>
        </form>
        <div>
          {salons.map((x) => <div className="sal" key={x.id}>{x.logo && <img className="thumb" src={x.logo} alt="" />}<b>{x.name}</b><span className="t">{x.status === 'approved' ? '✔' : t('pending')}</span><span style={{ marginLeft: 'auto' }}><Change path={`/salons/${x.id}/`} field="logo" /></span></div>)}
          {salons.length > 0 && <form className="card form" onSubmit={create('/services/', { ...v, salon: +v.salon }, () => setV({ ...v, name: '', price: '' }))}>
            <h3>{t('addService')}</h3>
            <label>{t('directory')}<select required value={v.salon} onChange={(e) => setV({ ...v, salon: e.target.value })}><option value="" />{salons.filter((x) => x.status === 'approved').map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
            <label>{t('name')}<input required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></label>
            <label>{t('price')} (TSh)<input required type="number" min="0" value={v.price} onChange={(e) => setV({ ...v, price: e.target.value })} /></label>
            <label>Min<input type="number" min="5" value={v.duration_minutes} onChange={(e) => setV({ ...v, duration_minutes: +e.target.value })} /></label>
            <button className="btn p">{t('save')}</button>
          </form>}
        </div>
      </div>}
      {user.role === 'seller' && <div className="dir">
        <form className="card form" onSubmit={create('/products/', p, () => { setP({ ...p, name: '', description: '', price: '' }); setImg(null) }, img, 'image')}>
          <h3>{t('addProduct')}</h3>
          <label>{t('name')}<input required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
          <label>{t('desc')}<input value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} /></label>
          <label>{t('price')} (TSh)<input required type="number" min="0" value={p.price} onChange={(e) => setP({ ...p, price: e.target.value })} /></label>
          <label>{t('stock')}<input required type="number" min="0" value={p.stock} onChange={(e) => setP({ ...p, stock: +e.target.value })} /></label>
          <Pick label={t('photo')} onFile={setImg} />
          <button className="btn p">{t('save')}</button>
        </form>
        <div>{prods.map((x) => <div className="sal" key={x.id}>{x.image && <img className="thumb" src={x.image} alt="" />}<b>{x.name}</b><span className="t">{tsh(x.price)} · {x.status === 'approved' ? '✔' : t('pending')}</span><span style={{ marginLeft: 'auto' }}><Change path={`/products/${x.id}/`} field="image" /></span></div>)}</div>
      </div>}
    </div></section>
  )
}