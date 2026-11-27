import { createContext, useContext, useState } from 'react'

const D = {
  en: {
    home: 'Home', services: 'Services', shop: 'Shop', awards: 'Awards', directory: 'Directory', events: 'Events', learn: 'Learn',
    login: 'Login', register: 'Register', logout: 'Logout', account: 'Account', cart: 'Cart', dashboard: 'Dashboard',
    h1a: 'Your style.', h1b: 'Your business.', h1c: 'All in one place.',
    heroP: 'Book trusted barbers and stylists, shop professional equipment, vote for Africa’s best talent and grow your salon — all with one Salon Hub account.',
    find: 'Find a pro', where: 'Your location (e.g. Mbeya)', all: 'All types',
    ecoT: 'More than a salon. A whole ecosystem.', how: 'How it works',
    s1: 'Search & compare', s1p: 'Pick a service and location. See verified professionals and prices.',
    s2: 'Book from your phone', s2p: 'Choose a time, at the salon or at your door.',
    s3: 'Pay & review', s3p: 'Pay by mobile money or card (coming soon), then rate your visit.',
    book: 'Book now', bookT: 'Book an appointment', service: 'Service', when: 'Date & time', atHome: 'Visit me at home', address: 'Address', note: 'Note (optional)',
    price: 'Price', add: 'Add to cart', empty: 'Nothing here yet.', total: 'Total', checkout: 'Place order', phone: 'Phone', qty: 'Quantity',
    vote: 'Vote', votes: 'votes', nominees: 'Nominees', pick: 'Choose a category', closed: 'Voting closed',
    username: 'Username', password: 'Password', first: 'First name', role: 'I am a…', customer: 'Customer', professional: 'Professional', seller: 'Seller',
    verify: 'Verify phone', sendCode: 'Send code', code: '6-digit code', verified: 'Phone verified',
    myBookings: 'My bookings', myOrders: 'My orders', confirm: 'Confirm', complete: 'Complete', cancel: 'Cancel',
    regSalon: 'Register your salon', name: 'Name', city: 'City', type: 'Business type', desc: 'Description', save: 'Save',
    addService: 'Add service', addProduct: 'Add product', stock: 'Stock', pending: 'Awaiting admin approval', loginFirst: 'Please log in first.',
    free: 'Free to list. Our team verifies every salon.', footer: 'Connecting people, professionals and products across Africa.',
    artT: 'Articles', evT: 'Upcoming events', search: 'Search…', saved: 'Saved.', done: 'Done.', logo: 'Logo', photo: 'Photo', changePhoto: 'Change photo', imgHelp: 'JPG, PNG or WebP, max 2 MB',
  },
  sw: {
    home: 'Nyumbani', services: 'Huduma', shop: 'Duka', awards: 'Tuzo', directory: 'Saraka', events: 'Matukio', learn: 'Jifunze',
    login: 'Ingia', register: 'Jisajili', logout: 'Toka', account: 'Akaunti', cart: 'Kikapu', dashboard: 'Dashibodi',
    h1a: 'Mtindo wako.', h1b: 'Biashara yako.', h1c: 'Yote mahali pamoja.',
    heroP: 'Weka miadi na vinyozi na wasusi wanaoaminika, nunua vifaa vya kitaalamu, wapigie kura vipaji bora vya Afrika na kuza saluni yako — kwa akaunti moja ya Salon Hub.',
    find: 'Tafuta mtaalamu', where: 'Mahali ulipo (mf. Mbeya)', all: 'Aina zote',
    ecoT: 'Zaidi ya saluni. Mfumo mzima.', how: 'Inavyofanya kazi',
    s1: 'Tafuta na linganisha', s1p: 'Chagua huduma na eneo. Ona wataalamu waliothibitishwa na bei.',
    s2: 'Weka miadi kwa simu', s2p: 'Chagua muda, saluni au nyumbani kwako.',
    s3: 'Lipa na toa maoni', s3p: 'Lipa kwa pesa ya simu au kadi (inakuja hivi karibuni), kisha tathmini huduma.',
    book: 'Weka miadi', bookT: 'Weka miadi', service: 'Huduma', when: 'Tarehe na saa', atHome: 'Nitembelee nyumbani', address: 'Anwani', note: 'Maelezo (si lazima)',
    price: 'Bei', add: 'Weka kikapuni', empty: 'Hakuna kitu bado.', total: 'Jumla', checkout: 'Agiza', phone: 'Simu', qty: 'Idadi',
    vote: 'Piga kura', votes: 'kura', nominees: 'Walioteuliwa', pick: 'Chagua kipengele', closed: 'Kura zimefungwa',
    username: 'Jina la mtumiaji', password: 'Nenosiri', first: 'Jina la kwanza', role: 'Mimi ni…', customer: 'Mteja', professional: 'Mtaalamu', seller: 'Muuzaji',
    verify: 'Thibitisha simu', sendCode: 'Tuma msimbo', code: 'Msimbo wa tarakimu 6', verified: 'Simu imethibitishwa',
    myBookings: 'Miadi yangu', myOrders: 'Oda zangu', confirm: 'Thibitisha', complete: 'Kamilisha', cancel: 'Ghairi',
    regSalon: 'Sajili saluni yako', name: 'Jina', city: 'Mji', type: 'Aina ya biashara', desc: 'Maelezo', save: 'Hifadhi',
    addService: 'Ongeza huduma', addProduct: 'Ongeza bidhaa', stock: 'Hisa', pending: 'Inasubiri idhini ya msimamizi', loginFirst: 'Tafadhali ingia kwanza.',
    free: 'Usajili ni bure. Timu yetu inahakiki kila saluni.', footer: 'Tunaunganisha watu, wataalamu na bidhaa kote Afrika.',
    artT: 'Makala', evT: 'Matukio yajayo', search: 'Tafuta…', saved: 'Imehifadhiwa.', done: 'Imekamilika.', logo: 'Nembo', photo: 'Picha', changePhoto: 'Badili picha', imgHelp: 'JPG, PNG au WebP, upeo MB 2',
  },
}
const C = createContext()
export const useT = () => useContext(C)
export function I18n({ children }) {
  const [lang, setLang] = useState('en')
  const change = (l) => { setLang(l); try { localStorage.setItem('sh_lang', l) } catch {}; document.documentElement.lang = l }
  const t = (k) => D[lang][k] ?? D.en[k] ?? k
  return <C.Provider value={{ t, lang, setLang: change }}>{children}</C.Provider>
}