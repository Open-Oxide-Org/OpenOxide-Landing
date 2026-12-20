import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { lenis } from '../hooks/useSmoothScroll.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const STEPS = [
  {
    num: '01',
    title: 'Projects workspace',
    short: 'Projects',
    desc: 'Group applications, compose stacks, and managed databases under one workspace.',
    badge: 'Workspace',
    route: '/projects',
    src: '/workflow/01-projects.png',
  },
  {
    num: '02',
    title: 'Production environment',
    short: 'Environment',
    desc: 'Inspect environment services, port mappings, and host status at a glance.',
    badge: 'production',
    route: '/projects/1',
    src: '/workflow/02-environment.png',
  },
  {
    num: '03',
    title: 'Service control',
    short: 'Service menu',
    desc: 'Open the General view to configure Source & Provider, restart, or launch a terminal.',
    badge: 'General',
    route: '/services/1',
    src: '/workflow/03-service-menu.png',
  },
  {
    num: '04',
    title: 'Git & Railpack builder',
    short: 'Source & Builder',
    desc: 'Connect a Git repo and branch, choose the Railpack builder, and set container port 80.',
    badge: 'Railpack · :80',
    route: '/services/1 · Source',
    src: '/workflow/04-source-builder.png',
  },
  {
    num: '05',
    title: 'Deploy webhook ready',
    short: 'Webhook',
    desc: 'Source attached with an auto-generated push webhook URL for GitHub, GitLab, Gitea, or Bitbucket.',
    badge: 'Push to deploy',
    route: '/services/1 · Webhook',
    src: '/workflow/05-deploy-webhook.png',
  },
  {
    num: '06',
    title: 'Running & live telemetry',
    short: 'Live metrics',
    desc: 'Service goes RUNNING with 1x replica, 11.5 MB RAM, 0.0% CPU, and expandable build logs.',
    badge: 'RUNNING · 11.5 MB',
    route: '/services/1 · Live',
    src: '/workflow/06-running-metrics.png',
  },
  {
    num: '07',
    title: "Domain & Let's Encrypt TLS",
    short: 'Domain & TLS',
    desc: "Attach an sslip.io or custom domain with automatic HTTPS redirect and Let's Encrypt certs.",
    badge: 'HTTPS / TLS',
    route: '/services/1?tab=Domains',
    src: '/workflow/07-domain-tls.png',
  },
  {
    num: '08',
    title: 'Live architecture canvas',
    short: 'Architecture',
    desc: 'Interactive topology maps your running service directly to its live HTTPS domain node.',
    badge: 'Live canvas',
    route: '/services/1?tab=Architecture',
    src: '/workflow/08-architecture.png',
  },
]

export default function WorkflowScrollytelling() {
  const scopeRef = useRef(null)
  const pinRef = useRef(null)
  const stageRef = useRef(null)
  const progressBarRef = useRef(null)
  const stRef = useRef(null)
  const activeRef = useRef(0)
  const tabRefs = useRef([])
  const [active, setActive] = useState(0)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
      const pinEl = pinRef.current
      const stage = stageRef.current
      if (!pinEl || !stage) return

      const revealTween = gsap.fromTo(
        stage,
        { opacity: 0, y: 24, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: pinEl,
            start: 'top 90%',
            end: 'top 104px',
            scrub: 0.2,
            invalidateOnRefresh: true,
          },
        }
      )

      const st = ScrollTrigger.create({
        trigger: pinEl,
        start: 'top 84px',
        end: () => `+=${Math.max(window.innerHeight * 3.0, 2400)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.2,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleY(${p})`
          }
          const idx = Math.min(STEPS.length - 1, Math.max(0, Math.floor(p * STEPS.length)))
          if (idx !== activeRef.current) {
            activeRef.current = idx
            setActive(idx)
          }
        },
        onRefresh: (self) => {
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleY(${self.progress})`
          }
        },
      })

      stRef.current = st
      return () => {
        stRef.current = null
        st.kill()
        revealTween.scrollTrigger?.kill()
        revealTween.kill()
      }
    })

    mm.add('(max-width: 959px) and (prefers-reduced-motion: no-preference)', () => {
      const pinEl = pinRef.current
      const stage = stageRef.current
      if (!pinEl || !stage) return

      const revealTween = gsap.fromTo(
        stage,
        { opacity: 0, y: 24, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: pinEl,
            start: 'top 92%',
            end: 'top 55%',
            scrub: 0.2,
            invalidateOnRefresh: true,
          },
        }
      )

      return () => {
        revealTween.scrollTrigger?.kill()
        revealTween.kill()
      }
    })

    return () => mm.revert()
  }, { scope: scopeRef })

  const goToStep = (index) => {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, index))
    const st = stRef.current
    if (st) {
      const targetProgress = (clamped + 0.5) / STEPS.length
      const targetY = st.start + (st.end - st.start) * targetProgress
      if (lenis) {
        lenis.scrollTo(targetY, { duration: 0.85, easing: (t) => 1 - Math.pow(1 - t, 4) })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
      return
    }
    activeRef.current = clamped
    setActive(clamped)
    const btn = tabRefs.current[clamped]
    if (btn && window.innerWidth < 960) {
      btn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
    }
  }

  const onTabKeyDown = (e, idx) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      const next = (idx + 1) % STEPS.length
      goToStep(next)
      tabRefs.current[next]?.focus()
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const prev = (idx - 1 + STEPS.length) % STEPS.length
      goToStep(prev)
      tabRefs.current[prev]?.focus()
    }
  }

  const step = STEPS[active]

  return (
    <section
      ref={scopeRef}
      className="container wf-section"
      id="s-workflow"
      data-snap
      data-label="Workflow"
    >
      <div ref={pinRef} className="wf-pin">
        <div ref={stageRef} className="wf-stage">
        <aside className="wf-rail" aria-label="Deployment workflow steps">
          <div className="wf-rail__head">
            <span className="mono wf-rail__label">Deploy flow</span>
            <span className="mono wf-rail__count">{step.num} / 0{STEPS.length}</span>
          </div>

          <div className="wf-rail__wrap">
            <div className="wf-track" aria-hidden="true">
              <i ref={progressBarRef} className="wf-track__fill" />
            </div>

            <div className="wf-tabs" role="tablist" aria-label="Workflow screenshots">
              {STEPS.map((item, i) => {
                const isActive = i === active
                return (
                  <button
                    key={item.num}
                    ref={(el) => { tabRefs.current[i] = el }}
                    type="button"
                    role="tab"
                    id={`wf-tab-${item.num}`}
                    aria-selected={isActive}
                    aria-controls={`wf-panel-${item.num}`}
                    tabIndex={isActive ? 0 : -1}
                    className={`wf-tab${isActive ? ' is-active' : ''}`}
                    onClick={() => goToStep(i)}
                    onKeyDown={(e) => onTabKeyDown(e, i)}
                  >
                    <span className="wf-tab__row">
                      <span className="wf-tab__num mono">{item.num}</span>
                      <span className="wf-tab__title">{item.title}</span>
                    </span>
                    <span className="wf-tab__desc-wrap" aria-hidden={!isActive}>
                      <span className="wf-tab__desc">{item.desc}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        <div
          className="wf-frame"
          role="tabpanel"
          id={`wf-panel-${step.num}`}
          aria-labelledby={`wf-tab-${step.num}`}
        >
          <div className="wf-chrome">
            <div className="wf-chrome__left">
              <span className="wf-step-pill mono">Step {step.num}</span>
              <span className="wf-chrome__title">{step.title}</span>
            </div>
            <div className="wf-chrome__right">
              <span className="wf-chrome__route mono">{step.route}</span>
              <span className="chip mono wf-chrome__badge">{step.badge}</span>
            </div>
          </div>

          <div className="wf-progress-mobile" aria-hidden="true">
            <i style={{ transform: `scaleX(${(active + 1) / STEPS.length})` }} />
          </div>

          <div className="wf-viewport">
            {STEPS.map((item, i) => (
              <img
                key={item.num}
                src={item.src}
                alt={`${item.title}: ${item.desc}`}
                width={2000}
                height={1310}
                loading="eager"
                decoding="async"
                draggable={false}
                className={`wf-shot${i === active ? ' is-active' : ''}`}
              />
            ))}
          </div>

          <div className="wf-footer">
            <p className="wf-footer__desc">{step.desc}</p>
            <div className="wf-footer__nav">
              <div className="wf-dots" aria-hidden="true">
                {STEPS.map((item, i) => (
                  <span key={item.num} className={i === active ? 'is-active' : ''} />
                ))}
              </div>
              <div className="wf-arrows">
                <button
                  type="button"
                  className="wf-arrow"
                  onClick={() => goToStep(active - 1)}
                  disabled={active === 0}
                  aria-label="Previous workflow step"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="wf-arrow"
                  onClick={() => goToStep(active + 1)}
                  disabled={active === STEPS.length - 1}
                  aria-label="Next workflow step"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  )
}
