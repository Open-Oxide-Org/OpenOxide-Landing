import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Idle RAM of the control plane (lower is better). Order matches PRODUCTS.
// Coolify 490 is the midpoint of the measured 460–520 MiB; sources are cited under the table.
export const METRIC = { label: 'Idle RAM', unit: 'MB', note: 'Control plane at idle', values: [50, 490, 831], fmt: (v) => `${Math.round(v)} MB` }
export const PRODUCTS = [
  { name: 'OpenOxide', sub: 'Beta v-0.1.20', color: '#f97316', highlight: true },
  { name: 'Coolify', sub: 'Laravel · Postgres · Redis', color: '#8b8b95' },
  { name: 'Dokploy', sub: 'Next.js · Postgres · Redis', color: '#5d5d68' },
]

const MAX_H = 3.6
const X = [-2.05, 0, 2.05]

export default function BenchmarkChart() {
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
    const cam = { az: 0.34, el: 0.30, dist: 9.6, lookY: 1.55 }
    const bars = PRODUCTS.map((p, i) => {
      const color = new THREE.Color(p.color)
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 1, 1.22),
        new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.2, emissive: color, emissiveIntensity: p.highlight ? 0.35 : 0.08 })
      )
      m.position.x = X[i]
      scene.add(m)
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 }))
      m.add(edges)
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
      renderer.setSize(w, h); camera.aspect = w / h
      cam.dist = Math.max(9.6, 13.6 / Math.max(0.75, w / h))
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(el)

    // hover orbit (smooth via quickTo)
    const toAz = gsap.quickTo(cam, 'az', { duration: 1.2, ease: 'power3.out' })
    const toEl = gsap.quickTo(cam, 'el', { duration: 1.2, ease: 'power3.out' })
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      toAz(0.34 + ((e.clientX - r.left) / r.width - 0.5) * 0.95)
      toEl(0.30 + (0.5 - (e.clientY - r.top) / r.height) * 0.32)
    }
    const onLeave = () => { toAz(0.34); toEl(0.30) }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)

    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)

    const lastTxt = []
    const tick = () => {
      if (!visible) return
      camera.position.set(Math.sin(cam.az) * Math.cos(cam.el) * cam.dist, Math.sin(cam.el) * cam.dist + cam.lookY, Math.cos(cam.az) * Math.cos(cam.el) * cam.dist)
      camera.lookAt(0, cam.lookY, 0)
      camera.updateMatrixWorld()
      bars.forEach((b, i) => {
        const h = Math.max(0.001, state.h[i])
        b.scale.y = h; b.position.y = h / 2
        place(valRefs.current[i], X[i], h + (PRODUCTS[i].highlight ? 0.52 : 0.42), 0, 0, 0, '-50%', '-100%')
        place(nameRefs.current[i], X[i], 0, 1.45, 0, 18)
      })
      const cfg = api.current.cfg
      tickRefs.current.forEach((n, i) => {
        place(n, -3.6, (i / T) * MAX_H, -1.7, -10, 0, '-100%', '-50%')
        if (n && cfg) { const t = cfg.fmtTick(((i / T) * state.max)); if (lastTxt[i] !== t) { n.textContent = t; lastTxt[i] = t } }
      })
      renderer.render(scene, camera)
    }
    gsap.ticker.add(tick)

    api.current = { state, bars, cfg: null }
    setReady(true)
    return () => {
      gsap.ticker.remove(tick); ro.disconnect(); io.disconnect()
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave)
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
    <div className="bench3d" ref={mount} role="img" aria-label="3D bar chart of idle RAM: OpenOxide 50 MB, Coolify about 490 MB, Dokploy about 831 MB">
      <div className="bench3d__labels" aria-hidden="true">
        {PRODUCTS.map((p, i) => (
          <div key={p.name} ref={(n) => (valRefs.current[i] = n)} className={`b3-val ${p.highlight ? 'b3-val--ox' : ''}`}>
            <span>0</span>{p.highlight && <em>Beta v-0.1.20</em>}
          </div>
        ))}
        {PRODUCTS.map((p, i) => (
          <div key={p.name + 'n'} ref={(n) => (nameRefs.current[i] = n)} className="b3-name">{p.name}</div>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} ref={(n) => (tickRefs.current[i] = n)} className="b3-tick">0</div>
        ))}
      </div>
    </div>
  )
}
