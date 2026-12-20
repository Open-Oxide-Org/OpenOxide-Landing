import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Idle RAM of the control plane (lower is better). Order matches PRODUCTS.
// Coolify 490 is the midpoint of the measured 460–520 MiB; sources are cited under the table.
export const METRIC = { label: 'Idle RAM', unit: 'MB', note: 'Control plane at idle', values: [50, 490, 831], fmt: (v) => `${Math.round(v)} MB` }
export const PRODUCTS = [
  { name: 'OpenOxide', sub: 'Laravel-Rust', color: '#f97316', highlight: true },
  { name: 'Coolify', sub: 'Laravel · Postgres · Redis', color: '#8b8b95' },
  { name: 'Dokploy', sub: 'Next.js · Postgres · Redis', color: '#5d5d68' },
]

const MAX_H = 3.6
const X = [-2.05, 0, 2.05]
const DEFAULT_THETA = 0.34
const DEFAULT_PHI = 0.30
const MIN_PHI = 0.08
const MAX_PHI = 1.18
const DRAG_SENS = 0.0085
const CLICK_SLOP = 5

export default function BenchmarkChart({ selected: controlledSelected, onSelect }) {
  const [uncontrolledSelected, setUncontrolledSelected] = useState(null)
  const isControlled = controlledSelected !== undefined
  const selected = isControlled ? controlledSelected : uncontrolledSelected
  const selectedRef = useRef(selected)
  selectedRef.current = selected
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  const selectRef = useRef(null)
  selectRef.current = (name) => {
    if (!isControlled) setUncontrolledSelected(name)
    onSelectRef.current?.(name)
  }

  const mount = useRef(null)
  const api = useRef({})
  const valRefs = useRef([])
  const nameRefs = useRef([])
  const tickRefs = useRef([])
  const [ready, setReady] = useState(false)

  // Scene setup (once)
  useEffect(() => {
    const el = mount.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
    const cam = { theta: DEFAULT_THETA, phi: DEFAULT_PHI, dist: 9.6, lookY: 1.55 }
    const orbit = { theta: DEFAULT_THETA, phi: DEFAULT_PHI, vTheta: 0, vPhi: 0 }
    const bars = PRODUCTS.map((p, i) => {
      const color = new THREE.Color(p.color)
      const baseEmissive = p.highlight ? 0.35 : 0.08
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 1, 1.22),
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.4,
          metalness: 0.2,
          emissive: color,
          emissiveIntensity: baseEmissive,
          transparent: true,
          opacity: 1,
        })
      )
      m.position.x = X[i]
      const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 })
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), edgeMat)
      m.userData = { index: i, name: p.name, baseEmissive, edgeMat }
      m.add(edges)
      scene.add(m)
      return m
    })
    scene.add(new THREE.AmbientLight(0xffffff, 0.7))
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 8, 6); scene.add(key)
    const rim = new THREE.PointLight(0xf97316, 40, 20); rim.position.set(-4, 3, 3); scene.add(rim)

    // floor + gridlines
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.03 }))
    floor.rotation.x = -Math.PI / 2; scene.add(floor)
    const gridPts = []
    const T = 4
    for (let i = 0; i <= T; i++) { const y = (i / T) * MAX_H; gridPts.push(-3.6, y, -1.7, 3.6, y, -1.7) }
    gridPts.push(-3.6, 0, 1.7, 3.6, 0, 1.7)
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3))
    scene.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1 })))

    const state = { h: [0, 0, 0], max: 1, prog: 0 }
    const v3 = new THREE.Vector3()
    const project = (x, y, z) => {
      v3.set(x, y, z).project(camera)
      const w = el.clientWidth, h = el.clientHeight
      return [(v3.x * 0.5 + 0.5) * w, (-v3.y * 0.5 + 0.5) * h]
    }
    const place = (node, x, y, z, dx = 0, dy = 0, ax = '-50%', ay = '-50%') => {
      if (!node) return
      const [px, py] = project(x, y, z)
      node.style.transform = `translate(${px + dx}px, ${py + dy}px) translate(${ax}, ${ay})`
    }

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      if (!w || !h) return
      const aspect = w / h
      renderer.setSize(w, h)
      camera.aspect = aspect
      if (aspect < 1.05) {
        cam.dist = Math.max(13.8, 14.8 / Math.max(0.68, aspect))
        cam.lookY = 0.85
      } else if (aspect < 1.35) {
        cam.dist = Math.max(11.0, 13.6 / aspect)
        cam.lookY = 1.25
      } else {
        cam.dist = 9.6
        cam.lookY = 1.55
      }
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(el)

    // Raycaster & pointer orbit / selection
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const hover = { index: -1, last: -1 }
    const drag = { active: false, id: null, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: 0, lastT: 0 }

    const hitBar = (clientX, clientY) => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return -1
      pointer.x = ((clientX - r.left) / r.width) * 2 - 1
      pointer.y = -((clientY - r.top) / r.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(bars, false)
      return hits.length ? hits[0].object.userData.index : -1
    }

    const updateHover = (clientX, clientY) => {
      if (drag.active) {
        el.style.cursor = 'grabbing'
        return
      }
      if (clientX == null || clientY == null) {
        hover.index = -1
        el.style.cursor = 'grab'
        return
      }
      const idx = hitBar(clientX, clientY)
      hover.index = idx
      el.style.cursor = idx !== -1 ? 'pointer' : 'grab'
    }

    const onWindowMove = (e) => {
      if (!drag.active || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.lastX
      const dy = e.clientY - drag.lastY
      drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY))
      drag.lastX = e.clientX
      drag.lastY = e.clientY

      const dTheta = -dx * DRAG_SENS
      const dPhi = dy * DRAG_SENS
      orbit.theta += dTheta
      orbit.phi = THREE.MathUtils.clamp(orbit.phi + dPhi, MIN_PHI, MAX_PHI)

      const now = performance.now()
      const dtMs = Math.max(now - drag.lastT, 8)
      drag.lastT = now
      const scale = 16 / dtMs
      orbit.vTheta = orbit.vTheta * 0.45 + dTheta * scale * 0.55
      orbit.vPhi = orbit.vPhi * 0.45 + dPhi * scale * 0.55
    }

    const endDrag = (e) => {
      if (!drag.active || e.pointerId !== drag.id) return
      drag.active = false
      drag.id = null
      try { el.releasePointerCapture(e.pointerId) } catch {}
      window.removeEventListener('pointermove', onWindowMove)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)

      if (e.type === 'pointerup' && drag.moved < CLICK_SLOP) {
        orbit.vTheta = 0
        orbit.vPhi = 0
        const idx = hitBar(e.clientX, e.clientY)
        if (idx !== -1) {
          const name = PRODUCTS[idx].name
          selectRef.current(selectedRef.current === name ? null : name)
        } else {
          selectRef.current(null)
        }
      } else if (performance.now() - drag.lastT > 80) {
        orbit.vTheta = 0
        orbit.vPhi = 0
      }

      const r = el.getBoundingClientRect()
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      updateHover(inside ? e.clientX : null, inside ? e.clientY : null)
    }

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      drag.active = true
      drag.id = e.pointerId
      drag.startX = e.clientX
      drag.startY = e.clientY
      drag.lastX = e.clientX
      drag.lastY = e.clientY
      drag.moved = 0
      drag.lastT = performance.now()
      orbit.vTheta = 0
      orbit.vPhi = 0
      hover.index = -1
      el.style.cursor = 'grabbing'
      try { el.setPointerCapture(e.pointerId) } catch {}
      window.addEventListener('pointermove', onWindowMove)
      window.addEventListener('pointerup', endDrag)
      window.addEventListener('pointercancel', endDrag)
    }

    const onElMove = (e) => updateHover(e.clientX, e.clientY)
    const onElLeave = () => { if (!drag.active) updateHover(null, null) }
    const onDblClick = () => {
      const TWO_PI = Math.PI * 2
      const diff = ((cam.theta - DEFAULT_THETA + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI
      cam.theta = DEFAULT_THETA + diff
      orbit.theta = DEFAULT_THETA
      orbit.phi = DEFAULT_PHI
      orbit.vTheta = 0
      orbit.vPhi = 0
    }

    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onElMove)
    el.addEventListener('pointerleave', onElLeave)
    el.addEventListener('dblclick', onDblClick)

    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)

    const lastTxt = []
    const tick = (_, deltaTime) => {
      if (!visible) return
      const dt = Math.min((deltaTime || 16.67) / 1000, 0.05)

      if (!drag.active && (Math.abs(orbit.vTheta) > 1e-4 || Math.abs(orbit.vPhi) > 1e-4)) {
        const step = dt * 60
        orbit.theta += orbit.vTheta * step
        orbit.phi = THREE.MathUtils.clamp(orbit.phi + orbit.vPhi * step, MIN_PHI, MAX_PHI)
        const decay = Math.exp(-5.5 * dt)
        orbit.vTheta *= decay
        orbit.vPhi *= decay
        if (orbit.phi <= MIN_PHI || orbit.phi >= MAX_PHI) orbit.vPhi = 0
      }

      const damp = 1 - Math.exp(-11 * dt)
      cam.theta += (orbit.theta - cam.theta) * damp
      cam.phi += (orbit.phi - cam.phi) * damp

      camera.position.set(
        Math.sin(cam.theta) * Math.cos(cam.phi) * cam.dist,
        Math.sin(cam.phi) * cam.dist + cam.lookY,
        Math.cos(cam.theta) * Math.cos(cam.phi) * cam.dist
      )
      camera.lookAt(0, cam.lookY, 0)
      camera.updateMatrixWorld()

      const selIdx = PRODUCTS.findIndex((p) => p.name === selectedRef.current)
      const hasSel = selIdx !== -1
      const hovIdx = hover.index

      if (hover.last !== hovIdx) {
        hover.last = hovIdx
        PRODUCTS.forEach((_, i) => {
          valRefs.current[i]?.classList.toggle('is-hovered', i === hovIdx)
          nameRefs.current[i]?.classList.toggle('is-hovered', i === hovIdx)
        })
      }

      bars.forEach((b, i) => {
        const h = Math.max(0.001, state.h[i])
        const isSel = i === selIdx
        const isHov = i === hovIdx
        const baseEm = b.userData.baseEmissive

        const targetOpacity = hasSel && !isSel ? (isHov ? 0.65 : 0.42) : 1
        const targetEmissive = isSel
          ? (PRODUCTS[i].highlight ? 0.78 : 0.55)
          : hasSel
            ? (isHov ? Math.max(baseEm, 0.22) : baseEm * 0.4)
            : isHov
              ? (PRODUCTS[i].highlight ? 0.56 : 0.30)
              : baseEm
        const targetEdgeOp = isSel ? 0.85 : hasSel ? (isHov ? 0.35 : 0.12) : isHov ? 0.58 : 0.25
        const targetScaleXZ = isSel ? 1.05 : isHov ? 1.025 : 1

        b.material.opacity += (targetOpacity - b.material.opacity) * damp
        b.material.emissiveIntensity += (targetEmissive - b.material.emissiveIntensity) * damp
        b.userData.edgeMat.opacity += (targetEdgeOp - b.userData.edgeMat.opacity) * damp
        const s = b.scale.x + (targetScaleXZ - b.scale.x) * damp
        b.scale.set(s, h, s)
        b.position.y = h / 2

        const isNarrow = el.clientWidth < 400
        place(valRefs.current[i], X[i], h + (PRODUCTS[i].highlight ? 0.52 : 0.42), 0, 0, 0, '-50%', '-100%')
        place(nameRefs.current[i], X[i], 0, 1.45, 0, isNarrow ? 12 : 18)
      })
      const cfg = api.current.cfg
      const tickDx = el.clientWidth < 400 ? -6 : -10
      tickRefs.current.forEach((n, i) => {
        place(n, -3.6, (i / T) * MAX_H, -1.7, tickDx, 0, '-100%', '-50%')
        if (n && cfg) { const t = cfg.fmtTick(((i / T) * state.max)); if (lastTxt[i] !== t) { n.textContent = t; lastTxt[i] = t } }
      })
      renderer.render(scene, camera)
    }
    gsap.ticker.add(tick)

    api.current = { state, bars, cfg: null }
    setReady(true)
    return () => {
      gsap.ticker.remove(tick); ro.disconnect(); io.disconnect()
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onElMove)
      el.removeEventListener('pointerleave', onElLeave)
      el.removeEventListener('dblclick', onDblClick)
      window.removeEventListener('pointermove', onWindowMove)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
      gsap.killTweensOf(cam); gsap.killTweensOf(state)
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
      renderer.dispose(); el.removeChild(renderer.domElement)
    }
  }, [])

  // Scroll-in: tween bar heights and displayed values
  useEffect(() => {
    if (!ready) return
    const { state } = api.current
    const m = METRIC
    const max = Math.max(...m.values) * 1.08
    api.current.cfg = { fmtTick: (v) => String(Math.round(v)) }
    const shown = { v: [...(state.shownV || [0, 0, 0])] }
    const run = () => {
      gsap.killTweensOf(state); gsap.killTweensOf(shown.v)
      const target = m.values.map((v) => Math.max(0.06, (v / max) * MAX_H))
      gsap.killTweensOf(state.h)
      target.forEach((t, i) => gsap.to(state.h, { [i]: t, duration: 1.3 + i * 0.12, ease: 'back.out(1.2)' }))
      gsap.to(state, { max, duration: 1.2, ease: 'power2.out' })
      gsap.to(shown.v, {
        endArray: m.values, duration: 1.3, ease: 'power3.out',
        onUpdate: () => { shown.v.forEach((v, i) => { const n = valRefs.current[i]; if (n) n.firstChild.textContent = `${i ? '~' : ''}${m.fmt(v)}` }); state.shownV = shown.v },
      })
    }
    if (!state.started) {
      state.h = [0, 0, 0]
      const st = ScrollTrigger.create({ trigger: mount.current, start: 'top 80%', once: true, onEnter: () => { state.started = true; run() } })
      return () => st.kill()
    }
    run()
  }, [ready])

  return (
    <div
      className="bench3d"
      ref={mount}
      role="img"
      aria-label="3D bar chart of idle RAM: OpenOxide 50 MB, Coolify about 490 MB, Dokploy about 831 MB. Drag to rotate, double-click to reset, click a bar to highlight."
    >
      <div className="bench3d__labels" aria-hidden="true">
        {PRODUCTS.map((p, i) => {
          const isSel = selected === p.name
          const isDim = selected != null && !isSel
          return (
            <div
              key={p.name}
              ref={(n) => (valRefs.current[i] = n)}
              className={`b3-val ${p.highlight ? 'b3-val--ox' : ''} ${isSel ? 'is-selected' : ''} ${isDim ? 'is-dimmed' : ''}`}
            >
              <span>0</span>
            </div>
          )
        })}
        {PRODUCTS.map((p, i) => {
          const isSel = selected === p.name
          const isDim = selected != null && !isSel
          return (
            <div
              key={p.name + 'n'}
              ref={(n) => (nameRefs.current[i] = n)}
              className={`b3-name ${isSel ? 'is-selected' : ''} ${isDim ? 'is-dimmed' : ''}`}
            >
              {p.name}
            </div>
          )
        })}
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} ref={(n) => (tickRefs.current[i] = n)} className="b3-tick">0</div>
        ))}
      </div>
    </div>
  )
}
