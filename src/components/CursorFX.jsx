import { useEffect, useRef } from 'react'

// The big lens appears ONLY over buttons/controls (their box) or over rendered text glyph
// lines (measured with Range rects). Block-level headings/paragraphs span full width, so we
// never trust the element box for text: empty space beside a short line stays the small ring.
const CONTROLS = 'button, [role="button"], [role="tab"], .btn, a, input, textarea, select'
const TOL = 4
const range = typeof document !== 'undefined' ? document.createRange() : null
const overText = (el, x, y) => {
  for (const n of el.childNodes) {
    if (n.nodeType !== 3 || !n.textContent.trim()) continue
    range.selectNodeContents(n)
    for (const r of range.getClientRects()) {
      if (x >= r.left - TOL && x <= r.right + TOL && y >= r.top - TOL && y <= r.bottom + TOL) return true
    }
  }
  return false
}
const isBare = (t, x, y) => {
  if (!t || t.nodeType !== 1) return true
  if (t.closest(CONTROLS)) return false
  return !overText(t, x, y)
}

// Micro-dust trail (canvas) + snappy DOM lens that expands and inverts the content beneath it
// over text and buttons only. Everything is pointer-events:none; disabled on touch and reduced motion.
export default function CursorFX() {
  const canvasRef = useRef(null)
  const lensRef = useRef(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return
    const canvas = canvasRef.current
    const lens = lensRef.current
    const ctx = canvas.getContext('2d')
    let w = 0, h = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth; h = window.innerHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const mouse = { x: -200, y: -200, px: -200, py: -200, on: false }
    const pos = { x: -200, y: -200, size: 20 }
    let mode = 'idle' // idle | text (text = full inverting lens)
    const SIZES = { idle: 20, text: 96 }
    const parts = []
    const COLORS = ['249,115,22', '251,146,60', '253,186,116', '255,237,213']
    const MAX = 140

    const spawn = (x, y, n, speed) => {
      for (let i = 0; i < n && parts.length < MAX; i++) {
        const a = Math.random() * Math.PI * 2
        const s = Math.random() * speed
        parts.push({
          x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(a) * s * 0.5, vy: Math.sin(a) * s * 0.5 - 0.05,
          life: 1, decay: 0.03 + Math.random() * 0.035,
          size: 0.8 + Math.random() * 1.0,
          rgb: COLORS[(Math.random() * COLORS.length) | 0],
          alpha: 0.35 + Math.random() * 0.4,
        })
      }
    }

    const onMove = (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY
      if (!mouse.on) { mouse.on = true; pos.x = mouse.x; pos.y = mouse.y; mouse.px = mouse.x; mouse.py = mouse.y; lens.style.opacity = '1' }
      const t = e.target
      const next = isBare(t, e.clientX, e.clientY) ? 'idle' : 'text'
      if (next !== mode) { mode = next; lens.dataset.mode = mode }
      const dx = mouse.x - mouse.px, dy = mouse.y - mouse.py
      const dist = Math.hypot(dx, dy)
      if (dist > 2) {
        const steps = Math.min(3, Math.ceil(dist / 16))
        for (let i = 0; i < steps; i++) {
          const k = i / steps
          spawn(mouse.px + dx * k, mouse.py + dy * k, 2, 0.8 + Math.min(dist / 50, 1))
        }
      }
      mouse.px = mouse.x; mouse.py = mouse.y
    }
    const onLeave = () => { mouse.on = false; lens.style.opacity = '0' }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)

    let raf, visible = !document.hidden
    const onVis = () => { visible = !document.hidden }
    document.addEventListener('visibilitychange', onVis)
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      // Snappy follow (high lerp) so the lens never lags; size eases a bit softer.
      pos.x += (mouse.x - pos.x) * 0.45
      pos.y += (mouse.y - pos.y) * 0.45
      pos.size += (SIZES[mode] - pos.size) * 0.2
      lens.style.width = lens.style.height = `${pos.size}px`
      lens.style.transform = `translate3d(${pos.x - pos.size / 2}px, ${pos.y - pos.size / 2}px, 0)`

      ctx.clearRect(0, 0, w, h)
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]
        p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96
        p.life -= p.decay
        if (p.life <= 0) { parts.splice(i, 1); continue }
        ctx.fillStyle = `rgba(${p.rgb},${p.alpha * p.life})`
        ctx.fillRect(p.x, p.y, p.size, p.size)
      }
    }
    loop()
    document.documentElement.classList.add('has-cursorfx')

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
      document.documentElement.classList.remove('has-cursorfx')
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="cursorfx" aria-hidden="true" style={{ pointerEvents: 'none' }} />
      <div ref={lensRef} className="cursorlens" data-mode="idle" aria-hidden="true" style={{ pointerEvents: 'none' }} />
    </>
  )
}
