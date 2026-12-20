import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const MIN_THUMB_PX = 36
const MAX_THUMB_RATIO = 0.55

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

function getRouteFallback(pathname) {
  if (pathname.startsWith('/about')) return { id: 'about', label: 'About' }
  if (pathname.startsWith('/contact')) return { id: 'contact', label: 'Contact' }
  return { id: 's-hero', label: 'Intro' }
}

function detectActiveSection(pathname) {
  const sections = document.querySelectorAll('[data-snap][data-label]')
  if (!sections.length) return getRouteFallback(pathname)

  const docHeight = document.documentElement.scrollHeight
  const winHeight = window.innerHeight
  const scrollY = window.scrollY || window.pageYOffset || 0

  if (scrollY + winHeight >= docHeight - 24) {
    const last = sections[sections.length - 1]
    return { id: last.id || 's-faq', label: last.dataset.label || 'FAQ' }
  }

  const anchorY = winHeight * 0.42
  let current = sections[0]
  for (let i = 0; i < sections.length; i += 1) {
    const rect = sections[i].getBoundingClientRect()
    if (rect.top <= anchorY) {
      current = sections[i]
    } else {
      break
    }
  }

  return {
    id: current.id || 's-hero',
    label: current.dataset.label || 'Intro',
  }
}

function scrollPageTo(targetY, immediate) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lenis = window.__lenis
  if (lenis && typeof lenis.scrollTo === 'function') {
    lenis.scrollTo(targetY, immediate || reduced ? { immediate: true } : { duration: 0.75 })
    return
  }
  window.scrollTo({
    top: targetY,
    behavior: immediate || reduced ? 'instant' : 'smooth',
  })
}

export default function SideScrollbar() {
  const { pathname } = useLocation()
  const rootRef = useRef(null)
  const trackRef = useRef(null)
  const thumbRef = useRef(null)
  const dragRef = useRef(null)
  const metricsRef = useRef({ trackHeight: 0, thumbHeight: MIN_THUMB_PX, thumbTop: 0, maxScroll: 0 })
  const sectionRef = useRef(getRouteFallback(pathname))

  const [dragging, setDragging] = useState(false)
  const [scrollable, setScrollable] = useState(true)
  const [section, setSection] = useState(() => getRouteFallback(pathname))

  const sync = useCallback(() => {
    const trackEl = trackRef.current
    const thumbEl = thumbRef.current
    const rootEl = rootRef.current
    if (!trackEl || !thumbEl || !rootEl) return

    const trackHeight = trackEl.clientHeight
    const docHeight = document.documentElement.scrollHeight
    const winHeight = window.innerHeight
    const maxScroll = Math.max(0, docHeight - winHeight)
    const canScroll = maxScroll > 2 && trackHeight > 0

    setScrollable((prev) => (prev === canScroll ? prev : canScroll))

    if (canScroll) {
      const rawThumb = (winHeight / docHeight) * trackHeight
      const thumbHeight = clamp(rawThumb, MIN_THUMB_PX, Math.max(MIN_THUMB_PX, trackHeight * MAX_THUMB_RATIO))
      const scrollY = window.scrollY || window.pageYOffset || 0
      const progress = clamp(scrollY / maxScroll, 0, 1)
      const travel = Math.max(0, trackHeight - thumbHeight)
      const thumbTop = progress * travel

      metricsRef.current = { trackHeight, thumbHeight, thumbTop, maxScroll }
      thumbEl.style.height = `${thumbHeight}px`
      thumbEl.style.transform = `translate3d(0, ${thumbTop}px, 0)`
      rootEl.setAttribute('aria-valuenow', String(Math.round(progress * 100)))
    }

    const nextSection = detectActiveSection(pathname)
    if (nextSection.id !== sectionRef.current.id || nextSection.label !== sectionRef.current.label) {
      sectionRef.current = nextSection
      setSection(nextSection)
    }
  }, [pathname])

  useEffect(() => {
    let rafId = 0
    const schedule = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        sync()
      })
    }

    sync()
    const initTimer = window.setTimeout(schedule, 140)

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    ScrollTrigger.addEventListener('refresh', schedule)

    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(schedule)
      ro.observe(document.documentElement)
      if (document.body) ro.observe(document.body)
    }

    return () => {
      window.clearTimeout(initTimer)
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      ScrollTrigger.removeEventListener('refresh', schedule)
      if (ro) ro.disconnect()
    }
  }, [sync])

  useEffect(() => {
    const onPointerMove = (e) => {
      const drag = dragRef.current
      if (!drag) return
      const deltaY = e.clientY - drag.startY
      if (!drag.active) {
        if (Math.abs(deltaY) < 3) return
        drag.active = true
      }
      const { trackHeight, thumbHeight, maxScroll } = metricsRef.current
      const travel = Math.max(1, trackHeight - thumbHeight)
      const nextTop = clamp(drag.startThumbTop + deltaY, 0, travel)
      const ratio = nextTop / travel
      scrollPageTo(ratio * maxScroll, true)
    }

    const stopDrag = () => {
      if (!dragRef.current) return
      dragRef.current = null
      setDragging(false)
      document.body.style.userSelect = ''
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
      document.body.style.userSelect = ''
    }
  }, [])

  const onTrackPointerDown = (e) => {
    if (e.button !== 0) return
    const trackEl = trackRef.current
    if (!trackEl) return
    const rect = trackEl.getBoundingClientRect()
    const { thumbHeight, maxScroll } = metricsRef.current
    const travel = Math.max(1, rect.height - thumbHeight)
    const clickOffset = e.clientY - rect.top - thumbHeight / 2
    const nextTop = clamp(clickOffset, 0, travel)
    const ratio = nextTop / travel

    scrollPageTo(ratio * maxScroll, false)

    dragRef.current = { startY: e.clientY, startThumbTop: nextTop, active: false }
    setDragging(true)
    document.body.style.userSelect = 'none'
  }

  const onThumbPointerDown = (e) => {
    if (e.button !== 0) return
    e.stopPropagation()
    dragRef.current = {
      startY: e.clientY,
      startThumbTop: metricsRef.current.thumbTop,
      active: true,
    }
    setDragging(true)
    document.body.style.userSelect = 'none'
  }

  return (
    <div
      ref={rootRef}
      className={`side-scroll${dragging ? ' is-dragging' : ''}${scrollable ? '' : ' is-hidden'}`}
      data-section={section.id}
      role="scrollbar"
      aria-label="Page scroll"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      tabIndex={-1}
      onPointerDown={onTrackPointerDown}
    >
      <div ref={trackRef} className="side-scroll__track">
        <div
          ref={thumbRef}
          className="side-scroll__thumb"
          onPointerDown={onThumbPointerDown}
        >
          <span className="side-scroll__fx" aria-hidden="true" />
          <span className="side-scroll__pill mono" aria-hidden="true">
            <span className="side-scroll__pill-dot" />
            {section.label}
          </span>
        </div>
      </div>
    </div>
  )
}
