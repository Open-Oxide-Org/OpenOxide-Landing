import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { lenis } from '../hooks/useSmoothScroll.js'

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

const SEG_COUNT = STEPS.length - 1
const HOLD_DURATION = 0.45
const TOTAL_DURATION = SEG_COUNT + HOLD_DURATION

export default function FlowStorytelling() {
  const scopeRef = useRef(null)
  const stageRef = useRef(null)
  const fillRef = useRef(null)
  const sparkRef = useRef(null)
  const stRef = useRef(null)
  const nodeRefs = useRef([])
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)

  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add(
      {
        isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
      },
      (context) => {
        const { isMobile } = context.conditions
        const stage = stageRef.current
        const fill = fillRef.current
        const spark = sparkRef.current
        if (!stage || !fill || !spark) return

        gsap.set(fill, { scaleX: 0, transformOrigin: 'left center' })
        gsap.set(spark, { left: '0%', opacity: 0 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            pin: true,
            pinSpacing: true,
            refreshPriority: 1,
            anticipatePin: 1,
            scrub: 0.25,
            start: isMobile ? 'center center' : 'top 22%',
            end: () => (isMobile ? '+=1200' : '+=1400'),
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const time = self.progress * TOTAL_DURATION
              const idx = Math.min(STEPS.length - 1, Math.max(0, Math.floor(time + 0.08)))
              if (idx !== activeRef.current) {
                activeRef.current = idx
                setActive(idx)
              }
            },
          },
        })

        tl.to(fill, { scaleX: 1, duration: SEG_COUNT, ease: 'none' }, 0)
          .to(spark, { opacity: 1, duration: 0.12, ease: 'none' }, 0)
          .to(spark, { left: '100%', duration: SEG_COUNT, ease: 'none' }, 0)
          .to(spark, { opacity: 0, duration: 0.25, ease: 'none' }, SEG_COUNT - 0.15)
          .to({}, { duration: HOLD_DURATION }, SEG_COUNT)

        stRef.current = tl.scrollTrigger

        return () => {
          stRef.current = null
          tl.scrollTrigger?.kill(true)
          tl.kill()
        }
      }
    )

    mm.add('(prefers-reduced-motion: reduce)', () => {
      const fill = fillRef.current
      const spark = sparkRef.current
      if (!fill || !spark) return
      const ratio = activeRef.current / SEG_COUNT
      gsap.set(fill, { scaleX: ratio, transformOrigin: 'left center' })
      gsap.set(spark, {
        left: `${ratio * 100}%`,
        opacity: activeRef.current > 0 && activeRef.current < SEG_COUNT ? 1 : 0,
      })
    })

    return () => mm.revert()
  }, { scope: scopeRef })

  const goToStep = (index) => {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, index))
    const st = stRef.current
    if (st) {
      const targetProgress =
        clamped === 0
          ? 0
          : clamped === STEPS.length - 1
            ? (SEG_COUNT + 0.15) / TOTAL_DURATION
            : clamped / TOTAL_DURATION
      const targetY = st.start + (st.end - st.start) * targetProgress
      if (lenis) {
        lenis.scrollTo(targetY, { duration: 0.75, easing: (t) => 1 - Math.pow(1 - t, 4) })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
      return
    }

    activeRef.current = clamped
    setActive(clamped)
    const ratio = clamped / SEG_COUNT
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (fillRef.current) {
      gsap.to(fillRef.current, {
        scaleX: ratio,
        duration: reduce ? 0 : 0.4,
        ease: 'power2.out',
      })
    }
    if (sparkRef.current) {
      gsap.to(sparkRef.current, {
        left: `${ratio * 100}%`,
        opacity: clamped > 0 && clamped < SEG_COUNT ? 1 : 0,
        duration: reduce ? 0 : 0.4,
        ease: 'power2.out',
      })
    }
  }

  const onNodeKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      const next = (idx + 1) % STEPS.length
      goToStep(next)
      nodeRefs.current[next]?.focus()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = (idx - 1 + STEPS.length) % STEPS.length
      goToStep(prev)
      nodeRefs.current[prev]?.focus()
    }
  }

  const currentStep = STEPS[active]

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

        <div className="flow-stepper">
          <div className="flow__pipeline">
            <div className="flow__track" aria-hidden="true">
              <div className="flow__rail" />
              <div ref={fillRef} className="flow__fill" />
              <span ref={sparkRef} className="flow__spark" />
            </div>

            <div className="flow__nodes" role="tablist" aria-label="Deployment flow steps">
              {STEPS.map((step, i) => {
                const isActive = i === active
                const isReached = i <= active
                return (
                  <button
                    key={step.num}
                    ref={(el) => { nodeRefs.current[i] = el }}
                    type="button"
                    role="tab"
                    id={`flow-tab-${step.num}`}
                    aria-selected={isActive}
                    aria-controls={`flow-panel-${step.num}`}
                    tabIndex={isActive ? 0 : -1}
                    className={`flow__node${isReached ? ' is-reached' : ''}${isActive ? ' is-active' : ''}`}
                    onClick={() => goToStep(i)}
                    onKeyDown={(e) => onNodeKeyDown(e, i)}
                  >
                    <span className="mono flow__n">{step.num}</span>
                    <span className="flow__label">{step.title}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div
            className="flow__spotlight"
            role="tabpanel"
            id={`flow-panel-${currentStep.num}`}
            aria-labelledby={`flow-tab-${currentStep.num}`}
            aria-live="polite"
          >
            {STEPS.map((step, i) => {
              const isActive = i === active
              return (
                <div
                  key={step.num}
                  className={`flow__panel${isActive ? ' is-active' : ''}`}
                  aria-hidden={!isActive}
                >
                  <h3 className="flow__title">{step.title}</h3>
                  <p className="flow__desc">{step.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
