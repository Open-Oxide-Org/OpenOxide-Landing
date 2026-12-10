import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export let lenis = null
const NAV = 70

// Smooth glide to an element (Lenis when active, native smooth otherwise).
export function scrollToEl(el, duration = 1.5) {
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -NAV, duration, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - NAV, behavior: 'smooth' })
}

// Plain Lenis smooth scrolling with natural momentum, driven by GSAP's ticker so
// ScrollTrigger stays in sync. No wheel hijacking, no snapping, no locks: every wheel/
// trackpad input moves the page immediately. Touch keeps native scroll; reduced-motion
// users get native scroll too.
export default function useSmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1, anchors: false })
    const bar = document.querySelector('.progress i')
    lenis.on('scroll', (l) => {
      ScrollTrigger.update()
      if (bar) bar.style.transform = `scaleX(${l.limit ? l.scroll / l.limit : 0})`
    })
    const tick = (time) => lenis && lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // Smooth in-page anchor navigation (#section links)
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]')
      if (!a) return
      const id = a.getAttribute('href').slice(1)
      const target = id ? document.getElementById(id) : document.body
      if (!target) return
      e.preventDefault()
      if (id) scrollToEl(target, 1.4)
      else lenis.scrollTo(0, { duration: 1.4 })
    }
    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenis = null
    }
  }, [])
}

export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate })
  else window.scrollTo(0, 0)
}
