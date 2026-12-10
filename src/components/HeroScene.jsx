import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Interactive Rust-orange node topology: a panel core, orbiting agent nodes linked by
// pulsing "gRPC / mTLS" edges, inside a drifting particle field. Mouse parallax + drag-free tilt.
export default function HeroScene() {
  const mount = useRef(null)

  useEffect(() => {
    const el = mount.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0a0a0b, 0.045)
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    camera.position.set(0, 0, 11)

    const ORANGE = new THREE.Color('#f97316')
    const AMBER = new THREE.Color('#fb923c')
    const INDIGO = new THREE.Color('#5865F2')
    const root = new THREE.Group()
    scene.add(root)

    // Core: wireframe icosahedron + glowing nucleus
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.5, 1),
      new THREE.MeshBasicMaterial({ color: ORANGE, wireframe: true, transparent: true, opacity: 0.85 })
    )
    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 32, 32),
      new THREE.MeshBasicMaterial({ color: AMBER })
    )
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 32, 32),
      new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.14 })
    )
    root.add(core, nucleus, halo)

    // Agent nodes on a fibonacci sphere
    const N = 14
    const nodes = []
    const nodeGeo = new THREE.OctahedronGeometry(0.22, 0)
    for (let i = 0; i < N; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / N)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const r = 4 + (i % 3) * 0.55
      const pos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta) * 0.8,
        r * Math.cos(phi)
      )
      const isDiscord = i === 5
      const m = new THREE.Mesh(
        nodeGeo,
        new THREE.MeshBasicMaterial({ color: isDiscord ? INDIGO : i % 2 ? AMBER : ORANGE })
      )
      m.position.copy(pos)
      m.userData = { base: pos.clone(), phase: Math.random() * Math.PI * 2 }
      root.add(m)
      nodes.push(m)
    }

    // Edges + travelling pulses
    const linePos = []
    nodes.forEach((n) => linePos.push(0, 0, 0, n.position.x, n.position.y, n.position.z))
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3))
    const lines = new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.28 })
    )
    root.add(lines)
    const pulses = nodes.map((n, i) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }))
      p.userData = { t: Math.random(), speed: 0.003 + Math.random() * 0.004, node: n }
      root.add(p)
      return p
    })
    // mesh links between neighbours
    const meshPos = []
    nodes.forEach((a, i) => {
      const b = nodes[(i + 1) % N], c = nodes[(i + 4) % N]
      ;[b, c].forEach((o) => meshPos.push(a.position.x, a.position.y, a.position.z, o.position.x, o.position.y, o.position.z))
    })
    const meshGeo = new THREE.BufferGeometry()
    meshGeo.setAttribute('position', new THREE.Float32BufferAttribute(meshPos, 3))
    root.add(new THREE.LineSegments(meshGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07 })))

    // Particle field
    const COUNT = 900
    const pArr = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      const r = 6 + Math.random() * 14
      const a = Math.random() * Math.PI * 2
      const b = Math.acos(2 * Math.random() - 1)
      pArr[i * 3] = r * Math.sin(b) * Math.cos(a)
      pArr[i * 3 + 1] = r * Math.sin(b) * Math.sin(a)
      pArr[i * 3 + 2] = r * Math.cos(b)
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3))
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xfdba74, size: 0.035, transparent: true, opacity: 0.7, sizeAttenuation: true })
    )
    scene.add(particles)

    // Sizing
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.position.z = w < 640 ? 14 : 11
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    // Pointer parallax
    const target = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove)

    // Keep rendering while scrolling; only pause when the tab is hidden.
    let visible = !document.hidden
    const onVis = () => { visible = !document.hidden }
    document.addEventListener('visibilitychange', onVis)

    const tmp = new THREE.Vector3()
    const clock = new THREE.Clock()
    let raf
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const t = clock.getElapsedTime()
      const k = reduce ? 0 : 1
      cur.x += (target.x - cur.x) * 0.05
      cur.y += (target.y - cur.y) * 0.05
      root.rotation.y = t * 0.12 * k + cur.x * 0.6
      root.rotation.x = cur.y * 0.35 + Math.sin(t * 0.2) * 0.08 * k
      core.rotation.y = -t * 0.35 * k
      core.rotation.x = t * 0.2 * k
      const s = 1 + Math.sin(t * 2) * 0.05 * k
      halo.scale.setScalar(s)
      nodes.forEach((n) => {
        n.rotation.y = t * 0.8 * k
        n.rotation.x = t * 0.5 * k
        n.position.y = n.userData.base.y + Math.sin(t + n.userData.phase) * 0.18 * k
      })
      pulses.forEach((p) => {
        const u = p.userData
        u.t = (u.t + u.speed * k) % 1
        tmp.copy(u.node.position).multiplyScalar(u.t)
        p.position.copy(tmp)
      })
      particles.rotation.y = t * 0.02 * k
      particles.rotation.x = t * 0.01 * k
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onMove)
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) o.material.dispose()
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement)
    }
  }, [])

  return <div className="hero-scene" ref={mount} aria-hidden="true" />
}
