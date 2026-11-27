import { Link } from 'react-router-dom'
import { useT } from '../i18n.jsx'

export default function Contact() {
  const { lang } = useT()
  const sw = lang === 'sw'
  const cards = [
    ['\u{1F4CD}', sw ? 'Anwani' : 'Address', 'Dar es Salaam, Tanzania', null],
    ['\u{1F4DE}', sw ? 'Simu' : 'Phone', '+255 756 909 909', 'tel:+255756909909'],
    ['\u2709', sw ? 'Barua pepe' : 'Email', 'info@salonhub.co.tz', 'mailto:info@salonhub.co.tz'],
    ['\u{1F4AC}', 'WhatsApp', sw ? 'Tuandikie WhatsApp' : 'Message us on WhatsApp', 'https://wa.me/255756909909'],
  ]
  return (
    <section><div className="w">
      <h2>{sw ? 'Wasiliana nasi' : 'Contact us'}</h2>
      <p className="lead" style={{ marginBottom: 28 }}>{sw ? 'Tuko tayari kukusaidia na maswali kuhusu saluni, bidhaa, tuzo au matukio.' : 'Questions about salons, products, awards or events? We are happy to help.'}</p>
      <div className="g4">
        {cards.map(([icon, title, text, href]) => {
          const body = <><div className="ic">{icon}</div><h3>{title}</h3><p>{text}</p></>
          return href ? <a key={title} href={href} className="eco" target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{body}</a> : <div key={title} className="eco">{body}</div>
        })}
      </div>
      <p style={{ marginTop: 28 }}><Link className="btn l" to="/register">{sw ? 'Sajili saluni yako' : 'Register your salon'}</Link></p>
    </div></section>
  )
}