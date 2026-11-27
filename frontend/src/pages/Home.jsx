import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, tsh } from '../api.js'
import { useT } from '../i18n.jsx'
import { TYPES } from './Directory.jsx'
import { useSpy } from '../spy.js'

// Symbols are written as escapes so this file survives any text-encoding problem.
const E = { cut: '\u2702', bag: '\u{1F6CD}', cup: '\u{1F3C6}', tix: '\u{1F39F}', cap: '\u{1F393}', hand: '\u{1F91D}', pin: '\u{1F4CD}', mega: '\u{1F4E3}', ok: '\u2714', arr: '\u2192', bottle: '\u{1F9F4}', user: '\u{1F464}', shop: '\u{1F3EA}', phone: '\u{1F4F1}' }

const H = {
  en: {
    svc: 'All services', stats: ['African nations', 'Business types', 'Award categories', 'Free to list'],
    shopT: ['Great products.', 'More opportunity.'], shopP: 'Salon equipment, barber tools and beauty products from approved sellers.',
    allProducts: 'Explore the marketplace', sell: 'Become a seller', none: 'Nothing here yet. Check back soon.',
    awT: ['Honouring Africa\'s', 'finest talent'], awP: 'Explore the categories and vote for the best barbers and hairstylists across the continent.', allAw: 'See all categories', nom: 'nominees',
    dirT: ['Find a trusted', 'salon near you'], dirP: 'Every listing is reviewed by our team. Own a salon or barbershop? Register free and we will verify it.',
    regSalon: 'Register your salon', browse: 'Browse the directory',
    evT: ['Upcoming', 'events'], allEv: 'All events', edT: ['Latest from', 'education'], allEd: 'View all articles',
    joinT: ['Be part of the', 'Salon Hub community.'], joinP: 'Customer, professional or seller - there is a place for you.',
    cust: 'I\'m a customer', custP: 'Find services, book visits, shop products and vote for your favourites.', custB: 'Create account',
    pro: 'I\'m a professional', proP: 'Register a salon or offer services. Free to join, verified by our team.', proB: 'Register your salon',
    sel: 'I\'m a seller', selP: 'Apply to sell salon equipment and beauty products on the marketplace.', selB: 'Apply to sell',
    faqT: ['Common', 'questions'], pay: 'Payments methods:',
    faq: [['Is it free to list my salon?', 'Yes. Registering a salon or barbershop is free. Our team calls the owner to verify before the listing goes live.'], ['How are professionals approved?', 'Every professional account is reviewed by an administrator before it appears on the platform.'], ['How can I pay?', 'Mobile money and bank payments are planned. Details will be announced as they launch.'], ['How does award voting work?', 'Open a category, review the nominees and vote. You need a verified phone number, and you get one vote per category.']],
    nearby: 'Professional nearby', verified: 'Verified service provider', door: 'Professional at your door', bookVisit: 'BOOK A VISIT', tools: 'Tools for every professional.', mp: 'SALON HUB MARKETPLACE', soon: 'Coming soon',
    eco: [[E.cut, '/directory', 'Book a professional', 'Request a barber, hairdresser or salon professional.'], [E.bag, '/shop', 'Shop salon equipment', 'Grooming tools and beauty products from approved sellers.'], [E.cup, '/awards', 'Awards & voting', 'Explore categories and support your favourite professionals.'], [E.mega, '/contact', 'Promote your business', 'Reach customers through scheduled, paid advertising.'], [E.pin, '/directory', 'Salon directory', 'List your business free; our team verifies every listing.'], [E.cap, '/learn', 'Training & education', 'Tips, tutorials and insights from industry experts.'], [E.tix, '/events', 'Events & galas', 'Masterclasses, launches and the awards gala.'], [E.hand, '/register', 'Join the community', 'Customer, professional or seller - there is a place for you.']],
  },
  sw: {
    svc: 'Huduma zote', stats: ['Nchi za Afrika', 'Aina za biashara', 'Vipengele vya tuzo', 'Usajili bure'],
    shopT: ['Bidhaa bora.', 'Fursa zaidi.'], shopP: 'Vifaa vya saluni, zana za vinyozi na bidhaa za urembo kutoka kwa wauzaji walioidhinishwa.',
    allProducts: 'Tembelea soko', sell: 'Kuwa muuzaji', none: 'Hakuna kitu bado. Rudi hivi karibuni.',
    awT: ['Tunaheshimu', 'vipaji bora vya Afrika'], awP: 'Tazama vipengele na wapigie kura vinyozi na wasusi bora barani kote.', allAw: 'Tazama vipengele vyote', nom: 'walioteuliwa',
    dirT: ['Pata saluni', 'unayoiamini karibu nawe'], dirP: 'Kila saluni hukaguliwa na timu yetu. Una saluni au kinyozi? Jisajili bure nasi tutaihakiki.',
    regSalon: 'Sajili saluni yako', browse: 'Tazama saraka',
    evT: ['Matukio', 'yajayo'], allEv: 'Matukio yote', edT: ['Mpya kutoka', 'elimu'], allEd: 'Makala zote',
    joinT: ['Kuwa sehemu ya', 'jamii ya Salon Hub.'], joinP: 'Mteja, mtaalamu au muuzaji - kuna nafasi kwako.',
    cust: 'Mimi ni mteja', custP: 'Pata huduma, weka miadi, nunua bidhaa na wapigie kura unaowapenda.', custB: 'Fungua akaunti',
    pro: 'Mimi ni mtaalamu', proP: 'Sajili saluni au toa huduma. Bure kujiunga, inahakikiwa na timu yetu.', proB: 'Sajili saluni yako',
    sel: 'Mimi ni muuzaji', selP: 'Omba kuuza vifaa vya saluni na bidhaa za urembo sokoni.', selB: 'Omba kuuza',
    faqT: ['Maswali', 'ya mara kwa mara'], pay: 'Malipo yamepangwa:',
    faq: [['Je, kusajili saluni ni bure?', 'Ndiyo. Kusajili saluni au kinyozi ni bure. Timu yetu humpigia mmiliki simu kuhakiki kabla ya kuonekana.'], ['Wataalamu huidhinishwaje?', 'Kila akaunti ya mtaalamu hukaguliwa na msimamizi kabla ya kuonekana kwenye jukwaa.'], ['Ninaweza kulipaje?', 'Pesa ya simu na benki zimepangwa. Maelezo yatatangazwa yatakapozinduliwa.'], ['Kupiga kura kunafanyaje kazi?', 'Fungua kipengele, angalia walioteuliwa kisha piga kura. Unahitaji kuthibitisha namba ya simu, na kura moja kwa kila kipengele.']],
    nearby: 'Mtaalamu aliye karibu', verified: 'Mtoa huduma aliyethibitishwa', door: 'Mtaalamu mlangoni kwako', bookVisit: 'WEKA MIADI', tools: 'Zana kwa kila mtaalamu.', mp: 'SOKO LA SALON HUB', soon: 'Inakuja hivi karibuni',
    eco: [[E.cut, '/directory', 'Weka miadi na mtaalamu', 'Omba kinyozi, msusi au mtaalamu wa saluni.'], [E.bag, '/shop', 'Nunua vifaa vya saluni', 'Zana na bidhaa za urembo kutoka kwa wauzaji walioidhinishwa.'], [E.cup, '/awards', 'Tuzo na kura', 'Tazama vipengele na wasaidie wataalamu unaowapenda.'], [E.mega, '/contact', 'Tangaza biashara yako', 'Wafikie wateja kupitia matangazo yaliyopangwa ya kulipia.'], [E.pin, '/directory', 'Saraka ya saluni', 'Sajili biashara bure; timu yetu huhakiki kila saluni.'], [E.cap, '/learn', 'Mafunzo na elimu', 'Vidokezo na mafunzo kutoka kwa wataalamu.'], [E.tix, '/events', 'Matukio na sherehe', 'Semina, uzinduzi na sherehe za tuzo.'], [E.hand, '/register', 'Jiunge na jamii', 'Mteja, mtaalamu au muuzaji - kuna nafasi kwako.']],
  },
}

function useData(path) {
  const [rows, setRows] = useState([])
  useEffect(() => { api(path, { auth: false }).then((d) => setRows(d.results || [])).catch(() => {}) }, [path])
  return rows
}

const Head = ({ eyebrow, title, right }) => (
  <div className="head">
    <div><div className="eyebrow">{eyebrow}</div><h2>{title[0]} <em>{title[1]}</em></h2></div>{right}
  </div>
)

// Each card stays pinned after you finish reading it, and the next card slides up over it.
function Card({ children, className = '' }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const fit = () => { el.style.top = Math.min(72, window.innerHeight - el.offsetHeight) + 'px' }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    return () => { ro.disconnect(); window.removeEventListener('resize', fit) }
  }, [])
  return <section ref={ref} className={'stackcard ' + className}>{children}</section>
}
export default function Home() {
  const { t, lang } = useT()
  const h = H[lang]
  useSpy()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const products = useData('/products/?ordering=-created').slice(0, 4)
  const cats = useData('/categories/')
  const salons = useData('/salons/').slice(0, 3)
  const events = useData('/events/').slice(0, 2)
  const arts = useData('/articles/').slice(0, 3)

  return (
    <>
      <Card className="hero"><i className="spy" data-nav="home" data-id="sec-home" hidden></i><div className="w hg">
        <div>
          <div className="eyebrow">{t('h1a').replace('.', '')} - {t('h1b').replace('.', '')}</div>
          <h1>{t('h1a')}<br /><em>{t('h1b')}</em><br />{t('h1c')}</h1>
          <p className="lead">{t('heroP')}</p>
          <form className="srch2" onSubmit={(e) => { e.preventDefault(); nav(`/directory?q=${encodeURIComponent(q)}&type=${type}`) }}>
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label={h.svc}><option value="">{h.svc}</option>{TYPES.map((x) => <option key={x} value={x}>{x}</option>)}</select>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('where')} aria-label={t('where')} />
            <button className="btn p">{t('find')} {E.arr}</button>
          </form>
          <div className="chips"><span><b>{E.ok}</b> {t('free')}</span></div>
        </div>
        <div className="vis">
          <div className="card c2">
            <small className="cap">{h.mp}</small>
            <div className="bot"><i style={{ background: '#141c17', height: '60%' }} /><i style={{ background: 'var(--lime)', height: '100%' }} /><i style={{ background: '#d9a77a', height: '45%' }} /></div>
            <b style={{ display: 'block', marginTop: 10 }}>{h.tools}</b>
          </div>
          <div className="card c1">
            <div className="sub"><span><b>{h.nearby}</b><br />{h.verified}</span><span style={{ color: 'var(--olive)' }}>{'\u25CF'}</span></div>
            <div className="map"><span className="pin" style={{ left: '25%', top: '35%' }} /><span className="pin b" style={{ left: '65%', top: '55%' }} /></div>
            <div className="sub"><span>{h.bookVisit}<br /><b>{h.door}</b></span><Link to="/directory" className="ib" style={{ background: 'var(--dark)', color: 'var(--lime)' }}>{E.arr}</Link></div>
          </div>
        </div>
      </div><div className="stats"><div className="w sg">
        <div><b>54</b><span>{h.stats[0]}</span></div>
        <div><b>{TYPES.length}</b><span>{h.stats[1]}</span></div>
        <div><b>{cats.length || '-'}</b><span>{h.stats[2]}</span></div>
        <div><b>100%</b><span>{h.stats[3]}</span></div>
      </div></div></Card>

      <Card><div className="w">
        <i className="spy" data-nav="services" data-id="sec-services" hidden></i><Head eyebrow="Salon Hub" title={t('ecoT').split('. ')} right={null} />
        <div className="g4">
          {h.eco.map(([i, to, title, text]) => {
            const body = <><div className="ic">{i}</div><h3>{title}</h3><p>{text}</p>{!to && <small className="soon">{h.soon}</small>}</>
            return to ? <Link key={title} to={to} className="eco">{body}</Link> : <div key={title} className="eco">{body}</div>
          })}
        </div>
      </div></Card>

      <Card className="alt"><div className="w">
        <i className="spy" data-nav="services" data-id="" hidden></i><Head eyebrow="Salon Hub" title={[t('how'), '']} right={null} />
        <div className="g3">{[['01', 's1'], ['02', 's2'], ['03', 's3']].map(([n, k]) => <div key={n} className="step"><b>{n}</b><h3>{t(k)}</h3><p>{t(k + 'p')}</p></div>)}</div>
      </div></Card>

      <Card><div className="w">
        <i className="spy" data-nav="market" data-id="sec-market" hidden></i><Head eyebrow={t('shop')} title={h.shopT} right={<Link className="btn" to="/register">{h.sell} {E.arr}</Link>} />
        <p className="lead" style={{ marginBottom: 24 }}>{h.shopP}</p>
        {!products.length && <p className="lead">{h.none}</p>}
        <div className="g4">{products.map((p) => (
          <Link to={`/product/${p.id}`} className="prod" key={p.id}>
            <div className="pi">{p.image ? <img src={p.image} alt={p.name} /> : E.bottle}</div>
            <div className="pb"><h3>{p.name}</h3><p>{p.description}</p><div className="pr"><span>{p.old_price && <s>{tsh(p.old_price)}</s>}<b>{tsh(p.price)}</b></span></div></div>
          </Link>
        ))}</div>
        <p style={{ marginTop: 22 }}><Link className="btn p" to="/shop">{h.allProducts} {E.arr}</Link></p>
      </div></Card>

      <Card className="awards"><div className="w">
        <i className="spy" data-nav="awards" data-id="sec-awards" hidden></i><Head eyebrow={t('awards')} title={h.awT} right={<p className="lead" style={{ maxWidth: 420 }}>{h.awP}</p>} />
        {!cats.length && <p>{h.none}</p>}
        <div className="g4">{cats.slice(0, 4).map((c) => (
          <div className="aw" key={c.id}><i>{E.cup}</i><h3>{c.name} {c.year}</h3><p>{c.nominee_count} {h.nom}</p><Link className="btn" to={`/awards?c=${c.id}`}>{t('vote')}</Link></div>
        ))}</div>
        <p style={{ marginTop: 22 }}><Link className="btn" style={{ color: 'var(--ondark)', borderColor: 'var(--ondark)' }} to="/awards">{h.allAw} {E.arr}</Link></p>
      </div></Card>

      <Card><div className="w dir">
        <div>
          <i className="spy" data-nav="dir" data-id="sec-dir" hidden></i><div className="eyebrow">{t('directory')}</div>
          <h2>{h.dirT[0]} <em>{h.dirT[1]}</em></h2>
          <p className="lead" style={{ marginBottom: 22 }}>{h.dirP}</p>
          <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><Link className="btn p" to="/register">{h.regSalon} {E.arr}</Link><Link className="btn" to="/directory">{h.browse}</Link></p>
        </div>
        <div>
          {!salons.length && <p className="lead">{h.none}</p>}
          {salons.map((s) => (
            <Link to={`/salon/${s.id}`} className="sal" key={s.id}>
              {s.logo ? <img className="thumb" src={s.logo} alt="" /> : <div className="ic">{s.name[0]}</div>}
              <div><b>{s.name}</b><small style={{ display: 'block' }}>{s.business_type} - {s.city}</small></div><span className="t" style={{ marginLeft: 'auto' }}>{E.ok}</span>
            </Link>
          ))}
        </div>
      </div></Card>

      <Card className="alt"><div className="w">
        <i className="spy" data-nav="events" data-id="sec-events" hidden></i><Head eyebrow={t('events')} title={h.evT} right={<Link className="btn" to="/events">{h.allEv} {E.arr}</Link>} />
        {!events.length && <p className="lead">{h.none}</p>}
        <div className="g3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))' }}>{events.map((e) => {
          const d = new Date(e.date)
          return <Link to="/events" className="ev" key={e.id}><div className="dt">{d.getDate()}<small>{d.toLocaleString('en', { month: 'short' }).toUpperCase()}</small></div><div><h3>{e.title}</h3><p>{E.pin} {e.venue}</p></div></Link>
        })}</div>
      </div></Card>

      <Card><div className="w">
        <i className="spy" data-nav="edu" data-id="sec-edu" hidden></i><Head eyebrow={t('learn')} title={h.edT} right={<Link className="btn" to="/learn">{h.allEd} {E.arr}</Link>} />
        {!arts.length && <p className="lead">{h.none}</p>}
        <div className="g3">{arts.map((a) => <Link to={`/learn?open=${a.id}`} className="art" key={a.id}><span className="tag">{a.category.toUpperCase()}</span><h3>{a.title}</h3><p>{a.author_name} - {new Date(a.created).toLocaleDateString()}</p></Link>)}</div>
      </div></Card>

      <Card className="alt"><div className="w">
        <i className="spy" data-nav="contact" data-id="" hidden></i><Head eyebrow={t('register')} title={h.joinT} right={<p className="lead" style={{ maxWidth: 380 }}>{h.joinP}</p>} />
        <div className="join">
          <div className="jc"><div className="ic">{E.user}</div><h3>{h.cust}</h3><p>{h.custP}</p><Link className="btn p" to="/register">{h.custB}</Link></div>
          <div className="jc"><div className="ic">{E.cut}</div><h3>{h.pro}</h3><p>{h.proP}</p><Link className="btn l" to="/register">{h.proB}</Link></div>
          <div className="jc"><div className="ic">{E.shop}</div><h3>{h.sel}</h3><p>{h.selP}</p><Link className="btn" to="/register">{h.selB}</Link></div>
        </div>
        <div className="pay"><small>{h.pay}</small><span>M-Pesa</span><span>Tigo Pesa</span><span>Airtel Money</span><span>Bank</span><span>Cards</span></div>
      </div></Card>

      <Card><div className="w" style={{ maxWidth: 820 }}>
        <i className="spy" data-nav="contact" data-id="" hidden></i><Head eyebrow="FAQ" title={h.faqT} right={null} />
        {h.faq.map(([qq, a]) => <details key={qq}><summary>{qq}</summary><p>{a}</p></details>)}
      </div></Card>

      <Card className="alt">
        <div className="w">
          <i className="spy" data-nav="contact" data-id="sec-contact" hidden></i>
          <Head eyebrow="Salon Hub" title={lang === 'sw' ? ['Wasiliana', 'nasi'] : ['Contact', 'us']} right={null} />
          <div className="g4">
            {[['\u{1F4CD}', 'Dar es Salaam, Tanzania', null], ['\u{1F4DE}', '+255 756 909 909', 'tel:+255756909909'], ['\u2709', 'info@salonhub.co.tz', 'mailto:info@salonhub.co.tz'], ['\u{1F4AC}', 'WhatsApp', 'https://wa.me/255756909909']].map(([i, text, href]) => {
              const body = <><div className="ic">{i}</div><h3>{text}</h3></>
              return href ? <a key={text} href={href} className="eco" target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{body}</a> : <div key={text} className="eco">{body}</div>
            })}
          </div>
        </div>
      </Card>
    </>
  )
}