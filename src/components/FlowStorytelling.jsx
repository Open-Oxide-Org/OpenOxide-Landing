import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const STEPS = [
  {
    num: '01',
    title: 'Connect',
    desc: 'Install the panel, add a server. It bootstraps the OpenOxide agent (a Rust binary) over SSH and issues an mTLS cert.',
  },
  {
    num: '02',
    title: 'Build',
    desc: 'Pick a Git source and a builder. The engine plans it as a typed build spec.',
  },
  {
    num: '03',
    title: 'Ship',
    desc: 'Container, Compose or Swarm stack goes live behind Traefik with TLS. Failures auto-restore.',
  },
  {
    num: '04',
    title: 'Observe',
    desc: 'Live logs, terminals, HTTP analytics and WASM-powered host metrics — all in one panel.',
  },
]

const LIT_CIRCLE = {
  borderColor: 'rgba(249, 115, 22, 0.92)',
  color: '#fb923c',
  backgroundColor: '#1e130c',
  boxShadow: '0 0 22px rgba(249, 115, 22, 0.45), inset 0 0 12px rgba(249, 115, 22, 0.2)',
}

const UNLIT_CIRCLE = {
  borderColor: 'rgba(255, 255, 255, 0.16)',
  color: 'rgba(255, 255, 255, 0.45)',
  backgroundColor: '#0a0a0b',
  boxShadow: '0 0 0px rgba(249, 115, 22, 0), inset 0 0 0px rgba(249, 115, 22, 0)',
}

export default function FlowStorytelling() {
  const scopeRef = useRef(null)
  const stageRef = useRef(null)
  const stepRefs = useRef([])
  const circleRefs = useRef([])
  const titleRefs = useRef([])
  const segRefs = useRef([])
  const sparkRefs = useRef([])

  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const stage = stageRef.current
      if (!stage) return

      const steps = stepRefs.current
      const circles = circleRefs.current
      const titles = titleRefs.current
      const segs = segRefs.current
      const sparks = sparkRefs.current

      if (steps.length < STEPS.length || segs.length < STEPS.length - 1) return

      // Initial state: 01 Connect is visible and lit; 02–04 and segments 1→2, 2→3, 3→4 wait off-cue.
      gsap.set(steps[0], { opacity: 1, y: 0 })
      gsap.set(circles[0], LIT_CIRCLE)
      gsap.set(titles[0], { color: '#ffffff' })

      for (let i = 1; i < STEPS.length; i += 1) {
        gsap.set(steps[i], { opacity: 0, y: 18 })
        gsap.set(circles[i], UNLIT_CIRCLE)
        gsap.set(titles[i], { color: 'rgba(255, 255, 255, 0.55)' })
      }

      segs.forEach((seg) => {
        gsap.set(seg, { scaleY: 0, transformOrigin: 'top' })
      })
      sparks.forEach((spark) => {
        gsap.set(spark, { opacity: 0, top: '0%' })
      })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.25,
          start: 'top 96px',
          end: '+=1500',
          invalidateOnRefresh: true,
        },
      })

      for (let i = 0; i < STEPS.length - 1; i += 1) {
        const t = 0.08 + i * 1.0
        const nextIdx = i + 1

        tl.to(segs[i], { scaleY: 1, duration: 0.65, ease: 'none' }, t)
          .to(sparks[i], { opacity: 1, duration: 0.1, ease: 'none' }, t)
          .to(sparks[i], { top: '100%', duration: 0.65, ease: 'none' }, t)
          .to(sparks[i], { opacity: 0, duration: 0.14, ease: 'none' }, t + 0.53)
          .to(steps[nextIdx], { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, t + 0.52)
          .to(circles[nextIdx], { ...LIT_CIRCLE, duration: 0.32, ease: 'power2.out' }, t + 0.56)
          .to(titles[nextIdx], { color: '#ffffff', duration: 0.32, ease: 'power2.out' }, t + 0.56)
      }

      tl.to({}, { duration: 0.15 })

      return () => {
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    })

    return () => mm.revert()
  }, { scope: scopeRef })

  return (
    <section
      ref={scopeRef}
      className="container flow-section"
      id="s-flow"
      data-snap
      data-label="Flow"
    >
      <div ref={stageRef} className="flow-stage">
        <div className="flow__head">
          <h2 className="display display--md">From bare Linux box to live app.</h2>
        </div>

        <div className="flow">
          {STEPS.map((step, i) => (
            <div
              key={step.num}
              ref={(el) => { stepRefs.current[i] = el }}
              className="flow__step"
            >
              <span
                ref={(el) => { circleRefs.current[i] = el }}
                className="mono flow__n"
              >
                {step.num}
              </span>

              {i < STEPS.length - 1 && (
                <div className="flow__seg-wrap" aria-hidden="true">
                  <div
                    ref={(el) => { segRefs.current[i] = el }}
                    className="flow__seg"
                  />
                  <span
                    ref={(el) => { sparkRefs.current[i] = el }}
                    className="flow__spark"
                  />
                </div>
              )}

              <div className="flow__body">
                <h3
                  ref={(el) => { titleRefs.current[i] = el }}
                  className="flow__title"
                >
                  {step.title}
                </h3>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
