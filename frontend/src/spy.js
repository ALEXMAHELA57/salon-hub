import { useEffect } from 'react'

// Tells the top menu which card is on screen: home, services, market, awards, dir, events, edu or contact.
export function useSpy() {
  useEffect(() => {
    document.querySelectorAll('i.spy').forEach((m) => {
      const card = m.closest('.stackcard')
      if (!card) return
      card.dataset.nav = m.dataset.nav
      if (m.dataset.id && !document.getElementById(m.dataset.id)) card.id = m.dataset.id
    })
    let raf = 0
    let last = ''
    const tick = () => {
      raf = 0
      const line = 72 + (window.innerHeight - 72) * 0.35
      let cur = 'home'
      document.querySelectorAll('.stackcard').forEach((c) => {
        if (c.dataset.nav && c.getBoundingClientRect().top <= line) cur = c.dataset.nav
      })
      if (cur !== last) { last = cur; window.dispatchEvent(new CustomEvent('spy', { detail: cur })) }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    tick()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
}