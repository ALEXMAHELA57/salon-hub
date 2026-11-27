import { Link } from 'react-router-dom'
import { useT } from '../i18n.jsx'

const ITEMS = [
  ['\u2702', '/directory', ['Book a professional', 'Weka miadi na mtaalamu'], ['Request a barber, hairdresser or salon professional.', 'Omba kinyozi, msusi au mtaalamu wa saluni.']],
  ['\u{1F6CD}', '/shop', ['Shop salon equipment', 'Nunua vifaa vya saluni'], ['Grooming tools and beauty products from approved sellers.', 'Zana na bidhaa za urembo kutoka kwa wauzaji walioidhinishwa.']],
  ['\u{1F3C6}', '/awards', ['Awards & voting', 'Tuzo na kura'], ['Explore categories and vote for your favourite professionals.', 'Tazama vipengele na wapigie kura wataalamu unaowapenda.']],
  ['\u{1F4E3}', '/contact', ['Promote your business', 'Tangaza biashara yako'], ['Scheduled, paid advertising placements. Contact us to start.', 'Matangazo ya kulipia yaliyopangwa. Wasiliana nasi kuanza.']],
  ['\u{1F4CD}', '/directory', ['Salon directory', 'Saraka ya saluni'], ['List your business free; our team verifies every listing.', 'Sajili biashara bure; timu yetu huhakiki kila saluni.']],
  ['\u{1F393}', '/learn', ['Training & education', 'Mafunzo na elimu'], ['Tips, tutorials and insights from industry experts.', 'Vidokezo na mafunzo kutoka kwa wataalamu.']],
  ['\u{1F39F}', '/events', ['Events & galas', 'Matukio na sherehe'], ['Masterclasses, launches and the awards gala.', 'Semina, uzinduzi na sherehe za tuzo.']],
  ['\u{1F91D}', '/register', ['Join the community', 'Jiunge na jamii'], ['Customer, professional or seller - there is a place for you.', 'Mteja, mtaalamu au muuzaji - kuna nafasi kwako.']],
]

export default function Services() {
  const { t, lang } = useT()
  const i = lang === 'en' ? 0 : 1
  return (
    <section><div className="w">
      <h2>{t('services')}</h2>
      <p className="lead" style={{ marginBottom: 28 }}>{t('ecoT')}</p>
      <div className="g4">
        {ITEMS.map(([icon, to, title, text]) => {
          const body = <><div className="ic">{icon}</div><h3>{title[i]}</h3><p>{text[i]}</p></>
          return to ? <Link key={title[0]} to={to} className="eco">{body}</Link> : <div key={title[0]} className="eco">{body}</div>
        })}
      </div>
    </div></section>
  )
}