import { useEffect } from 'react'

// Cards that fade and rise into view as you scroll.
const SEL = '.eco,.prod,.aw,.step,.art,.ev,.jc,.sal,.nextcard'

export function useMotion(path) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement

    // 1) Reveal cards as they enter the screen (staggered within each row)
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('show')
      io.unobserve(e.target)
      setTimeout(() => { e.target.style.transitionDelay = '' }, 900)
    }), { threshold: 0.12 })
    const watch = (el) => {
      if (el.dataset.rv) return
      el.dataset.rv = '1'
      el.classList.add('rv')
      const i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0
      el.style.transitionDelay = (i % 4) * 70 + 'ms'
      io.observe(el)
    }
    const scan = () => document.querySelectorAll(SEL).forEach(watch)
    scan()
    const main = document.querySelector('main')
    const mo = new MutationObserver(scan)
    if (main) mo.observe(main, { childList: true, subtree: true })

    // 2) Scroll-linked motion: hero cards drift, stacked cards recede as the next one covers them
    let raf = 0
    const tick = () => {
      raf = 0
      root.style.setProperty('--sy', String(window.scrollY))
      const h = window.innerHeight
      const cards = document.querySelectorAll('.stackcard')
      cards.forEach((el, i) => {
        const next = cards[i + 1]
        if (!next) { el.style.setProperty('--recede', '0'); return }
        const p = (h - next.getBoundingClientRect().top) / (h - 72)
        el.style.setProperty('--recede', Math.max(0, Math.min(1, p)).toFixed(3))
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    tick()

    return () => {
      io.disconnect(); mo.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [path])
}