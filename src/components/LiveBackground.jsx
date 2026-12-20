import { useEffect, useRef } from 'react'

const GRID = 72
const MAX_DPR = 2
const SPOT_RADIUS = 215
const BEAM_COLORS = [
  { head: '253, 186, 116', mid: '249, 115, 22' },
  { head: '251, 146, 60', mid: '249, 115, 22' },
  { head: '244, 244, 245', mid: '161, 161, 170' },
]
const NODE_COLORS = ['249, 115, 22', '251, 146, 60', '56, 189, 248', '228, 228, 231']

const GLOWS = [
  {
    bx: 0.78,
    by: 0.16,
    ax: 0.06,
    ay: 0.05,
    sx: 0.13,
    sy: 0.17,
    sb: 0.23,
    phase: 0.4,
    rScale: 0.42,
    rgb: '249, 115, 22',
    alpha: 0.09,
  },
  {
    bx: 0.16,
    by: 0.52,
    ax: 0.05,
    ay: 0.06,
    sx: 0.11,
    sy: 0.14,
    sb: 0.19,
    phase: 2.3,
    rScale: 0.38,
    rgb: '56, 189, 248',
    alpha: 0.05,
  },
  {
    bx: 0.56,
    by: 0.84,
    ax: 0.07,
    ay: 0.04,
    sx: 0.09,
    sy: 0.15,
    sb: 0.21,
    phase: 4.1,
    rScale: 0.34,
    rgb: '251, 146, 60',
    alpha: 0.045,
  },
]

function rand(min, max) {
  return min + Math.random() * (max - min)
}

function createBeam(w, h, initialProgress = 0) {
  const cols = Math.max(2, Math.floor(w / GRID))
  const rows = Math.max(2, Math.floor(h / GRID))
  const horizontal = Math.random() < 0.58
  const dir = Math.random() < 0.5 ? 1 : -1
  const palette = BEAM_COLORS[(Math.random() * BEAM_COLORS.length) | 0]
  const length = rand(88, 176)
  const speed = rand(125, 215)

  if (horizontal) {
    const row = 1 + ((Math.random() * Math.max(1, rows - 1)) | 0)
    const span = rand(GRID * 3, Math.max(GRID * 4, w * 0.55))
    const startX =
      dir > 0
        ? Math.floor(rand(0, Math.max(1, w - span * 0.5)) / GRID) * GRID
        : Math.ceil(rand(span * 0.5, w) / GRID) * GRID
    return {
      horizontal: true,
      dir,
      y: row * GRID,
      start: startX,
      span,
      length,
      speed,
      progress: initialProgress,
      palette,
      peak: rand(0.42, 0.62),
      lastCross: -1,
    }
  }

  const col = 1 + ((Math.random() * Math.max(1, cols - 1)) | 0)
  const span = rand(GRID * 3, Math.max(GRID * 4, h * 0.6))
  const startY =
    dir > 0
      ? Math.floor(rand(0, Math.max(1, h - span * 0.5)) / GRID) * GRID
      : Math.ceil(rand(span * 0.5, h) / GRID) * GRID
  return {
    horizontal: false,
    dir,
    x: col * GRID,
    start: startY,
    span,
    length,
    speed,
    progress: initialProgress,
    palette,
    peak: rand(0.4, 0.58),
    lastCross: -1,
  }
}

function createNode(w, h, gx, gy, rgb) {
  const cols = Math.max(2, Math.floor(w / GRID))
  const rows = Math.max(2, Math.floor(h / GRID))
  const x = gx ?? (1 + ((Math.random() * Math.max(1, cols - 1)) | 0)) * GRID
  const y = gy ?? (1 + ((Math.random() * Math.max(1, rows - 1)) | 0)) * GRID
  return {
    x,
    y,
    age: 0,
    life: rand(2.2, 3.8),
    peak: rand(0.24, 0.42),
    radius: rand(10, 15),
    rgb: rgb ?? NODE_COLORS[(Math.random() * NODE_COLORS.length) | 0],
  }
}

export default function LiveBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

    let w = 0
    let h = 0
    let rafId = 0
    let lastTime = 0
    let elapsed = 0
    let beamTimer = 0
    let nodeTimer = 0

    const beams = []
    const nodes = []
    const pointer = { x: -999, y: -999, active: 0 }
    const spot = { x: -999, y: -999, alpha: 0 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawGlows = (time) => {
      const baseDim = Math.max(w, h)
      for (let i = 0; i < GLOWS.length; i++) {
        const g = GLOWS[i]
        const gx = w * (g.bx + Math.sin(time * g.sx + g.phase) * g.ax)
        const gy = h * (g.by + Math.cos(time * g.sy + g.phase * 1.3) * g.ay)
        const breathe = 0.88 + 0.12 * Math.sin(time * g.sb + g.phase)
        const radius = baseDim * g.rScale * (0.96 + 0.04 * breathe)
        const alpha = g.alpha * breathe

        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, radius)
        grad.addColorStop(0, `rgba(${g.rgb}, ${alpha.toFixed(4)})`)
        grad.addColorStop(0.45, `rgba(${g.rgb}, ${(alpha * 0.35).toFixed(4)})`)
        grad.addColorStop(1, `rgba(${g.rgb}, 0)`)

        ctx.fillStyle = grad
        ctx.fillRect(0, 0, w, h)
      }
    }

    const drawNodeDot = (x, y, rgb, alpha, glowRadius) => {
      if (alpha <= 0.005) return
      const grad = ctx.createRadialGradient(x, y, 0, x, y, glowRadius)
      grad.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.72).toFixed(4)})`)
      grad.addColorStop(0.45, `rgba(${rgb}, ${(alpha * 0.22).toFixed(4)})`)
      grad.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(x, y, glowRadius, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.85, alpha * 1.6).toFixed(4)})`
      ctx.beginPath()
      ctx.arc(x, y, 1.4, 0, Math.PI * 2)
      ctx.fill()
    }

    const drawBeam = (b) => {
      const fadeIn = Math.min(1, b.progress / 0.18)
      const fadeOut = Math.min(1, (1 - b.progress) / 0.24)
      const alpha = b.peak * Math.min(fadeIn, fadeOut)
      if (alpha <= 0.005) return

      const headPos = b.start + b.dir * b.span * b.progress
      const tailPos = headPos - b.dir * b.length

      if (b.horizontal) {
        const y = b.y
        const grad = ctx.createLinearGradient(tailPos, y, headPos, y)
        grad.addColorStop(0, `rgba(${b.palette.mid}, 0)`)
        grad.addColorStop(0.65, `rgba(${b.palette.mid}, ${(alpha * 0.35).toFixed(4)})`)
        grad.addColorStop(1, `rgba(${b.palette.head}, ${(alpha * 0.92).toFixed(4)})`)

        // Soft outer halo along the leading half
        const haloStart = headPos - b.dir * (b.length * 0.55)
        ctx.strokeStyle = `rgba(${b.palette.mid}, ${(alpha * 0.18).toFixed(4)})`
        ctx.lineWidth = 3.2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(haloStart, y)
        ctx.lineTo(headPos, y)
        ctx.stroke()

        // Crisp tapered core
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.moveTo(tailPos, y)
        ctx.lineTo(headPos, y)
        ctx.stroke()

        // Tiny head bloom
        const bloom = ctx.createRadialGradient(headPos, y, 0, headPos, y, 7)
        bloom.addColorStop(0, `rgba(${b.palette.head}, ${(alpha * 0.65).toFixed(4)})`)
        bloom.addColorStop(1, `rgba(${b.palette.mid}, 0)`)
        ctx.fillStyle = bloom
        ctx.beginPath()
        ctx.arc(headPos, y, 7, 0, Math.PI * 2)
        ctx.fill()
      } else {
        const x = b.x
        const grad = ctx.createLinearGradient(x, tailPos, x, headPos)
        grad.addColorStop(0, `rgba(${b.palette.mid}, 0)`)
        grad.addColorStop(0.65, `rgba(${b.palette.mid}, ${(alpha * 0.35).toFixed(4)})`)
        grad.addColorStop(1, `rgba(${b.palette.head}, ${(alpha * 0.92).toFixed(4)})`)

        const haloStart = headPos - b.dir * (b.length * 0.55)
        ctx.strokeStyle = `rgba(${b.palette.mid}, ${(alpha * 0.18).toFixed(4)})`
        ctx.lineWidth = 3.2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(x, haloStart)
        ctx.lineTo(x, headPos)
        ctx.stroke()

        ctx.strokeStyle = grad
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.moveTo(x, tailPos)
        ctx.lineTo(x, headPos)
        ctx.stroke()

        const bloom = ctx.createRadialGradient(x, headPos, 0, x, headPos, 7)
        bloom.addColorStop(0, `rgba(${b.palette.head}, ${(alpha * 0.65).toFixed(4)})`)
        bloom.addColorStop(1, `rgba(${b.palette.mid}, 0)`)
        ctx.fillStyle = bloom
        ctx.beginPath()
        ctx.arc(x, headPos, 7, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const drawSpotlight = () => {
      if (spot.alpha <= 0.005) return
      const { x: cx, y: cy, alpha } = spot

      // Soft understated radial glow
      const glowRadius = 290
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius)
      glow.addColorStop(0, `rgba(249, 115, 22, ${(0.07 * alpha).toFixed(4)})`)
      glow.addColorStop(0.45, `rgba(249, 115, 22, ${(0.028 * alpha).toFixed(4)})`)
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2)
      ctx.fill()

      // Crisp grid-line highlight inside spotlight circle
      const minCol = Math.max(0, Math.floor((cx - SPOT_RADIUS) / GRID))
      const maxCol = Math.ceil((cx + SPOT_RADIUS) / GRID)
      const minRow = Math.max(0, Math.floor((cy - SPOT_RADIUS) / GRID))
      const maxRow = Math.ceil((cy + SPOT_RADIUS) / GRID)

      ctx.lineWidth = 1
      ctx.lineCap = 'butt'

      for (let c = minCol; c <= maxCol; c++) {
        const gx = c * GRID
        const dx = gx - cx
        const distSq = SPOT_RADIUS * SPOT_RADIUS - dx * dx
        if (distSq <= 0) continue
        const span = Math.sqrt(distSq)
        const falloff = 1 - Math.abs(dx) / SPOT_RADIUS
        const lineAlpha = 0.16 * falloff * alpha
        if (lineAlpha <= 0.004) continue

        const y0 = cy - span
        const y1 = cy + span
        const grad = ctx.createLinearGradient(gx, y0, gx, y1)
        grad.addColorStop(0, 'rgba(251, 146, 60, 0)')
        grad.addColorStop(0.5, `rgba(251, 146, 60, ${lineAlpha.toFixed(4)})`)
        grad.addColorStop(1, 'rgba(251, 146, 60, 0)')
        ctx.strokeStyle = grad
        ctx.beginPath()
        ctx.moveTo(gx, y0)
        ctx.lineTo(gx, y1)
        ctx.stroke()
      }

      for (let r = minRow; r <= maxRow; r++) {
        const gy = r * GRID
        const dy = gy - cy
        const distSq = SPOT_RADIUS * SPOT_RADIUS - dy * dy
        if (distSq <= 0) continue
        const span = Math.sqrt(distSq)
        const falloff = 1 - Math.abs(dy) / SPOT_RADIUS
        const lineAlpha = 0.16 * falloff * alpha
        if (lineAlpha <= 0.004) continue

        const x0 = cx - span
        const x1 = cx + span
        const grad = ctx.createLinearGradient(x0, gy, x1, gy)
        grad.addColorStop(0, 'rgba(251, 146, 60, 0)')
        grad.addColorStop(0.5, `rgba(251, 146, 60, ${lineAlpha.toFixed(4)})`)
        grad.addColorStop(1, 'rgba(251, 146, 60, 0)')
        ctx.strokeStyle = grad
        ctx.beginPath()
        ctx.moveTo(x0, gy)
        ctx.lineTo(x1, gy)
        ctx.stroke()
      }

      // Subtle crossing dots near cursor
      for (let c = minCol; c <= maxCol; c++) {
        const gx = c * GRID
        const dx = gx - cx
        for (let r = minRow; r <= maxRow; r++) {
          const gy = r * GRID
          const dy = gy - cy
          const d = Math.hypot(dx, dy)
          if (d >= SPOT_RADIUS * 0.85) continue
          const k = 1 - d / (SPOT_RADIUS * 0.85)
          const dotAlpha = 0.34 * k * k * alpha
          if (dotAlpha <= 0.005) continue
          ctx.fillStyle = `rgba(253, 186, 116, ${dotAlpha.toFixed(4)})`
          ctx.beginPath()
          ctx.arc(gx, gy, 1.35, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, w, h)
      drawGlows(0)
      const cols = Math.max(2, Math.floor(w / GRID))
      const rows = Math.max(2, Math.floor(h / GRID))
      const staticPoints = [
        [Math.max(1, Math.round(cols * 0.25)) * GRID, Math.max(1, Math.round(rows * 0.3)) * GRID, '249, 115, 22', 0.24],
        [Math.max(1, Math.round(cols * 0.72)) * GRID, Math.max(1, Math.round(rows * 0.22)) * GRID, '251, 146, 60', 0.22],
        [Math.max(1, Math.round(cols * 0.62)) * GRID, Math.max(1, Math.round(rows * 0.7)) * GRID, '56, 189, 248', 0.18],
      ]
      for (let i = 0; i < staticPoints.length; i++) {
        const [px, py, rgb, a] = staticPoints[i]
        drawNodeDot(px, py, rgb, a, 12)
      }
    }

    const seedAmbientEntities = () => {
      if (beams.length === 0) {
        beams.push(createBeam(w, h, 0.25), createBeam(w, h, 0.62))
      }
      if (nodes.length === 0) {
        nodes.push(createNode(w, h), createNode(w, h), createNode(w, h))
      }
    }

    const step = (now) => {
      if (document.hidden || reduceQuery.matches) {
        rafId = 0
        return
      }
      const rawDt = (now - lastTime) / 1000
      lastTime = now
      const dt = Math.min(0.05, Math.max(0.001, rawDt))
      elapsed += dt

      const maxBeams = w < 640 ? 4 : 6
      const maxNodes = w < 640 ? 5 : 8

      // Spawn beams periodically
      beamTimer += dt
      if (beamTimer >= 0.85) {
        beamTimer = 0
        if (beams.length < maxBeams && Math.random() < 0.78) {
          beams.push(createBeam(w, h, 0))
        }
      }

      // Spawn ambient intersection nodes
      nodeTimer += dt
      if (nodeTimer >= 0.9) {
        nodeTimer = 0
        if (nodes.length < maxNodes && Math.random() < 0.7) {
          nodes.push(createNode(w, h))
        }
      }

      // Smooth lerp damping for cursor spotlight
      const posLerp = 1 - Math.exp(-8.5 * dt)
      const alphaLerp = 1 - Math.exp(-6.5 * dt)
      if (pointer.active > 0) {
        spot.x += (pointer.x - spot.x) * posLerp
        spot.y += (pointer.y - spot.y) * posLerp
      }
      spot.alpha += (pointer.active - spot.alpha) * alphaLerp

      // Render frame
      ctx.clearRect(0, 0, w, h)
      drawGlows(elapsed)
      drawSpotlight()

      // Update & render beams
      for (let i = beams.length - 1; i >= 0; i--) {
        const b = beams[i]
        b.progress += (b.speed * dt) / b.span
        if (b.progress >= 1) {
          beams.splice(i, 1)
          continue
        }

        // Occasionally pulse a grid crossing as the beam passes it
        const headPos = b.start + b.dir * b.span * b.progress
        const crossIndex = Math.round(headPos / GRID)
        if (crossIndex !== b.lastCross) {
          b.lastCross = crossIndex
          const crossCoord = crossIndex * GRID
          if (Math.abs(headPos - crossCoord) < 10 && nodes.length < maxNodes && Math.random() < 0.22) {
            if (b.horizontal && crossCoord > 0 && crossCoord < w) {
              nodes.push(createNode(w, h, crossCoord, b.y, b.palette.mid))
            } else if (!b.horizontal && crossCoord > 0 && crossCoord < h) {
              nodes.push(createNode(w, h, b.x, crossCoord, b.palette.mid))
            }
          }
        }

        drawBeam(b)
      }

      // Update & render intersection nodes
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i]
        n.age += dt
        if (n.age >= n.life) {
          nodes.splice(i, 1)
          continue
        }
        const t = n.age / n.life
        const alpha = n.peak * Math.sin(t * Math.PI)
        drawNodeDot(n.x, n.y, n.rgb, alpha, n.radius)
      }

      rafId = requestAnimationFrame(step)
    }

    const startLoop = () => {
      if (rafId || document.hidden || reduceQuery.matches) return
      seedAmbientEntities()
      lastTime = performance.now()
      rafId = requestAnimationFrame(step)
    }

    const stopLoop = () => {
      if (!rafId) return
      cancelAnimationFrame(rafId)
      rafId = 0
    }

    const onResize = () => {
      resize()
      if (reduceQuery.matches) {
        drawStaticFrame()
      }
    }

    const onPointerMove = (e) => {
      if (reduceQuery.matches || !finePointerQuery.matches || e.pointerType === 'touch') return
      pointer.x = e.clientX
      pointer.y = e.clientY
      if (pointer.active === 0 && spot.alpha < 0.02) {
        spot.x = e.clientX
        spot.y = e.clientY
      }
      pointer.active = 1
    }

    const onPointerLeave = () => {
      pointer.active = 0
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop()
      } else if (!reduceQuery.matches) {
        startLoop()
      }
    }

    const onMotionChange = () => {
      if (reduceQuery.matches) {
        stopLoop()
        pointer.active = 0
        spot.alpha = 0
        drawStaticFrame()
      } else {
        startLoop()
      }
    }

    resize()
    if (reduceQuery.matches) {
      drawStaticFrame()
    } else {
      startLoop()
    }

    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('blur', onPointerLeave)
    document.documentElement.addEventListener('mouseleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibilityChange)
    reduceQuery.addEventListener('change', onMotionChange)

    return () => {
      stopLoop()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('blur', onPointerLeave)
      document.documentElement.removeEventListener('mouseleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      reduceQuery.removeEventListener('change', onMotionChange)
    }
  }, [])

  return (
    <div className="live-bg" aria-hidden="true">
      <div className="live-bg__aurora live-bg__aurora--rust" />
      <div className="live-bg__aurora live-bg__aurora--cool" />
      <div className="live-bg__grid" />
      <canvas ref={canvasRef} className="live-bg__canvas" />
    </div>
  )
}
