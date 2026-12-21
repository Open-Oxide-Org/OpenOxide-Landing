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
  // Debounced resize handling (runs even for reduced-motion users): once the window size
  // settles, let Lenis re-measure and force ScrollTrigger to recompute every pin/spacer so
  // sections below a pinned block never keep stale offsets.
  useEffect(() => {
    let timer = 0
    let lastW = window.innerWidth
    let lastH = window.innerHeight
    const settle = () => {
      timer = 0
      lastW = window.innerWidth
      lastH = window.innerHeight
      if (lenis) lenis.resize()
      ScrollTrigger.refresh()
      if (lenis) lenis.resize()
    }
    const onResize = () => {
      if (window.innerWidth === lastW && window.innerHeight === lastH) return
      clearTimeout(timer)
      timer = setTimeout(settle, 250)
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    const vv = window.visualViewport
    vv && vv.addEventListener('resize', onResize)
    // Late layout shifts (webfonts, eager images) also move downstream sections.
    const onLoad = () => { clearTimeout(timer); timer = setTimeout(settle, 120) }
    window.addEventListener('load', onLoad)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onLoad).catch(() => {})
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
      vv && vv.removeEventListener('resize', onResize)
      window.removeEventListener('load', onLoad)
    }
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1, anchors: false })
    window.__lenis = lenis
    lenis.on('scroll', () => {
      ScrollTrigger.update()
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
      if (window.__lenis) delete window.__lenis
    }
  }, [])
}

export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate })
  else window.scrollTo(0, 0)
}
