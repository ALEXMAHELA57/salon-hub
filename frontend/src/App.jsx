import { Link, NavLink, Route, Routes, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useT } from './i18n.jsx'
import { useStore } from './store.jsx'
import Home from './pages/Home.jsx'
import { useMotion } from './motion.js'
import Services from './pages/Services.jsx'
import Contact from './pages/Contact.jsx'
import Directory from './pages/Directory.jsx'
import Salon from './pages/Salon.jsx'
import { Shop, Cart } from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Awards from './pages/Awards.jsx'
import { Events, Articles } from './pages/Content.jsx'
import { Account } from './pages/Auth.jsx'
import { Login, Register } from './pages/AuthForms.jsx'
import Dashboard from './pages/Dashboard.jsx'

const DOT = ' \u00B7 '
const L = {
  en: { home: 'Home', services: 'Services', market: 'Marketplace', awards: 'Awards', dir: 'Directory', events: 'Events', edu: 'Education', contact: 'Contact',  more: 'More from Salon Hub' },
  sw: { home: 'Nyumbani', services: 'Huduma', market: 'Soko', awards: 'Tuzo', dir: 'Saraka', events: 'Matukio', edu: 'Elimu', contact: 'Wasiliana', promo: 'Malipo ya pesa ya simu na benki yamepangwa', more: 'Zaidi kutoka Salon Hub' },
}
const LINKS = [['/', 'home'], ['/services', 'services'], ['/shop', 'market'], ['/awards', 'awards'], ['/directory', 'dir'], ['/events', 'events'], ['/learn', 'edu'], ['/contact', 'contact']]

function Explore() {
  const { lang } = useT()
  const { pathname } = useLocation()
  if (pathname === '/') return null
  const alias = { '/salon': '/directory', '/product': '/shop' }
  const base = '/' + pathname.split('/')[1]
  const at = LINKS.findIndex(([to]) => to === (alias[base] || base))
  const next = at >= 0 ? LINKS[(at + 1) % LINKS.length] : null
  return (
    <div className="explore"><div className="w">
      {next && <Link to={next[0]} className="nextcard"><small>{lang === 'sw' ? 'Inayofuata' : 'Next'}</small><b>{L[lang][next[1]]} {'\u2192'}</b></Link>}
      <h3>{L[lang].more}</h3>
      <div className="chips2">{LINKS.map(([to, k]) => <NavLink key={to} to={to} end={to === '/'}>{L[lang][k]}</NavLink>)}</div>
    </div></div>
  )
}

function Layout({ children }) {
  const { t, lang, setLang } = useT()
  const { user, logout, cart } = useStore()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [dark, setDark] = useState(false)
  const [spy, setSpy] = useState('home')
  useEffect(() => { const f = (e) => setSpy(e.detail); window.addEventListener('spy', f); return () => window.removeEventListener('spy', f) }, [])
  useEffect(() => { document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light') }, [dark])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  useMotion(pathname)
  const l = L[lang]
  const count = cart.reduce((n, i) => n + i.qty, 0)
  return (
    <>
      <div className="top"><div className="w">
        <span>{'\u{1F4CD}'} Dar es Salaam, Tanzania{DOT}{'\u{1F4DE}'} +255 756 909 909{DOT}{'\u2709'} info@salonhub.co.tz</span>
        <span>{'\u25CF'} {l.promo}</span>
      </div></div>
      <header><div className="w nav">
        <Link to="/" className="logo"><i>{'\u2702'}</i><span>SALON<em>HUB</em><small>BEAUTY{DOT}GROOMING{DOT}COMMERCE</small></span></Link>
        <nav className={open ? 'o' : ''} onClick={() => setOpen(false)}>
          <ul>{LINKS.map(([to, k]) => <li key={to}>{pathname === '/'
            ? <a href={'#' + k} className={spy === k ? 'active' : ''} onClick={(e) => { e.preventDefault(); const el = document.getElementById('sec-' + k); if (el) el.scrollIntoView({ behavior: 'smooth' }) }}>{l[k]}</a>
            : <NavLink to={to} end={to === '/'}>{l[k]}</NavLink>}</li>)}</ul>
        <div className="menu-acts">
          {user
            ? <><Link className="btn" to="/account">{user.username}</Link><button className="btn" onClick={() => { logout(); nav('/') }}>{t('logout')}</button></>
            : <><Link className="btn l" to="/login">{t('login')}</Link><Link className="btn" to="/register">{t('register')}</Link></>}
          <button className="btn" onClick={() => setDark(!dark)}>{dark ? 'Light mode' : 'Dark mode'}</button>
        </div>
        </nav>
        <div className="acts">
          
          <button className="ib hide-sm" onClick={() => setDark(!dark)} aria-label="Theme">{'\u25D0'}</button>
          <Link className="ib" to="/cart" aria-label={t('cart')}>{'\u{1F6D2}'}{count > 0 && <span className="cnt">{count}</span>}</Link>
          {user
            ? <><Link className="btn hide-m" to="/account">{user.username}</Link><button className="btn hide-m" onClick={() => { logout(); nav('/') }}>{t('logout')}</button></>
            : <><Link className="btn hide-m" to="/login">{t('login')}</Link><Link className="btn l hide-m" to="/register">{t('register')}</Link></>}
          <Link className="ib show-sm" to={user ? '/account' : '/login'} aria-label={user ? 'Account' : 'Login'}>{'\u{1F464}'}</Link>
          <button className="ib burger" onClick={() => setOpen(!open)} aria-label="Menu">{'\u2630'}</button>
        </div>
      </div></header>
      <main>{children}</main>
      <Explore />
      <footer><div className="w">
        <div className="fg">
          <div><Link to="/" className="logo"><i>{'\u2702'}</i><span>SALON<em style={{ color: 'var(--lime)' }}>HUB</em></span></Link><p style={{ opacity: .7, marginTop: 14, maxWidth: 280 }}>{t('footer')}</p></div>
          <div><h4>{l.services}</h4><ul><li><Link to="/directory">{l.dir}</Link></li><li><Link to="/shop">{l.market}</Link></li><li><Link to="/awards">{l.awards}</Link></li></ul></div>
          <div><h4>Salon Hub</h4><ul><li><Link to="/events">{l.events}</Link></li><li><Link to="/learn">{l.edu}</Link></li><li><Link to="/contact">{l.contact}</Link></li></ul></div>
          <div><h4>{l.contact}</h4><ul><li>Dar es Salaam, Tanzania</li><li>+255 756 909 909</li><li>info@salonhub.co.tz</li></ul></div>
        </div>
        <div className="fb"><span>{'\u00A9'} 2026 Salon Hub. All rights reserved.</span><span></span></div>
      </div></footer>
      <a className="wa" href="https://wa.me/255756909909" aria-label="WhatsApp">{'\u{1F4AC}'}</a>
    </>
  )
}

export default function App() {
  const { user, ready } = useStore()
  const guard = (el) => !ready ? null : user ? el : <Navigate to="/login" replace />
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/directory" element={<Directory />} />
        <Route path="/salon/:id" element={<Salon />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/awards" element={<Awards />} />
        <Route path="/events" element={<Events />} />
        <Route path="/learn" element={<Articles />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/account" element={guard(<Account />)} />
        <Route path="/dashboard" element={guard(<Dashboard />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}