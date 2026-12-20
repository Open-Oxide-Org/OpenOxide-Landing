import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
// HeroScene (Three.js background) is removed for now; src/components/HeroScene.jsx is kept for later.
import CopyCommand from '../components/CopyCommand.jsx'
import DiscordCTA from '../components/DiscordCTA.jsx'
import FaqSection from '../components/FaqSection.jsx'
import WorkflowScrollytelling from '../components/WorkflowScrollytelling.jsx'
import BenchmarkSection from '../components/BenchmarkSection.jsx'
import useReveal from '../hooks/useReveal.js'
import { QUICKSTART } from '../constants.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const stats = [
  ['62', 'forward-only engine migrations'],
  ['6', 'Git sources'],
  ['6', 'typed builders'],
  ['12', 'notification channels'],
]

const archPipeline = [
  {
    id: 'ui',
    title: 'Panel UI',
    stack: 'React 19 · Inertia',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <path d="M3 9h18" />
        <circle cx="6.5" cy="6.5" r="0.65" fill="currentColor" stroke="none" />
        <circle cx="9.2" cy="6.5" r="0.65" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'rust',
    title: 'Panel · Rust',
    stack: 'Axum · Tokio · SQLite',
    core: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="0.75" />
        <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
      </svg>
    ),
  },
  {
    id: 'agent',
    title: 'openoxide-host',
    stack: 'musl · wasmi',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l7 3v5c0 4.8-3 8.8-7 10-4-1.2-7-5.2-7-10V6l7-3Z" />
        <path d="M9.5 12l1.8 1.8 3.4-3.6" />
      </svg>
    ),
  },
  {
    id: 'docker',
    title: 'Docker Engine',
    stack: 'Compose · Swarm',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
        <path d="M3 12l9 4.5 9-4.5" />
        <path d="M3 16.5 12 21l9-4.5" />
      </svg>
    ),
  },
]

const features = [
  {
    t: 'Axum + Tokio core',
    d: 'The panel runs on laravel-rust 0.4 over Axum 0.8 and Tokio — SQLite by default, written to stay portable to Postgres. Secrets are encrypted at rest.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="0.75" />
        <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
      </svg>
    ),
  },
  {
    t: 'Typed builders, no shell soup',
    d: 'crates/os, crates/builder and the sh! IR macro describe every Docker, Git and systemd operation once — then run it locally, over SSH or through the agent.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m8 8-5 4 5 4" />
        <path d="m16 8 5 4-5 4" />
        <path d="m13.5 5-3 14" />
      </svg>
    ),
  },
  {
    t: 'openoxide-host agent',
    d: 'A deliberately dumb static musl binary running a wasmi WebAssembly runtime. Behaviour ships as sha256-verified WASM modules with fuel and memory caps.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l7 3v5c0 4.8-3 8.8-7 10-4-1.2-7-5.2-7-10V6l7-3Z" />
        <path d="M9.5 12l1.8 1.8 3.4-3.6" />
      </svg>
    ),
  },
  {
    t: 'gRPC over mTLS',
    d: 'The panel is its own CA (rcgen). Agents behind NAT dial out on port 7443 — no inbound ports — with russh SSH as the fallback executor.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        <circle cx="12" cy="16" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    t: 'Six builders, multiple sources',
    d: 'Build with Dockerfile, Nixpacks, Railpack, Static, Heroku or Paketo buildpacks from GitHub, GitLab, Gitea, Bitbucket, custom Git, Docker registries, or Drop archives.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
        <path d="M3 12l9 4.5 9-4.5" />
        <path d="M3 16.5 12 21l9-4.5" />
      </svg>
    ),
  },
  {
    t: 'Stacks & managed databases',
    d: 'Docker Compose and Swarm stacks, plus PostgreSQL (pgvector), MySQL, MariaDB, MongoDB, Redis and libSQL — with S3-compatible backups.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" />
        <path d="M4.5 5.5v6.5c0 1.38 3.36 2.5 7.5 2.5s7.5-1.12 7.5-2.5V5.5" />
        <path d="M4.5 12v6.5c0 1.38 3.36 2.5 7.5 2.5s7.5-1.12 7.5-2.5V12" />
      </svg>
    ),
  },
  {
    t: 'Traefik, TLS & DNS',
    d: 'Automatic Traefik routing, certificate issue/renew, and 7 DNS providers: Cloudflare, Hostinger, Infomaniak, OVH, Porkbun, Route 53, Spaceship.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3.6 9h16.8M3.6 15h16.8" />
        <path d="M12 3a13.5 13.5 0 0 0 0 18 13.5 13.5 0 0 0 0-18Z" />
      </svg>
    ),
  },
  {
    t: 'Vault & notifications',
    d: 'HashiCorp Vault / OpenBao references resolved at deploy time, and 12 notification channels from Slack and Discord to ntfy and SMS.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="7.5" cy="15.5" r="4" />
        <path d="M10.5 12.5 19.5 3.5" />
        <path d="M16 7l2.5 2.5" />
        <path d="M18.5 4.5 21 7" />
      </svg>
    ),
  },
  {
    t: 'A UI that shows the system',
    d: 'React 19 + TypeScript + Inertia v3 + Tailwind CSS 4, with React Flow topology, xterm terminals and live logs over WebSockets.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <path d="M3 9h18" />
        <path d="M9 9v11" />
      </svg>
    ),
  },
]

const flow = [
  ['01', 'Connect', 'Install the panel, add a server. It bootstraps the OpenOxide agent (a Rust binary) over SSH and issues an mTLS cert.'],
  ['02', 'Build', 'Pick a Git source and a builder. The engine plans it as a typed build spec.'],
  ['03', 'Ship', 'Container, Compose or Swarm stack goes live behind Traefik with TLS. Failures auto-restore.'],
  ['04', 'Observe', 'Live logs, terminals, HTTP analytics and WASM-powered host metrics — all in one panel.'],
]

export default function Overview() {
  const scope = useReveal()
  const hero = useRef(null)
  const archRef = useRef(null)
  const archExitRef = useRef(null)

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    tl.from('.h-line', { yPercent: 115, duration: 1.1, stagger: 0.12 })
      .from('.h-sub', { y: 22, opacity: 0, duration: 0.8 }, '-=0.7')
      .from('.h-cta > *', { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 }, '-=0.6')
    gsap.utils.toArray('.count').forEach((el) => {
      const end = Number(el.dataset.n)
      const o = { v: 0 }
      gsap.to(o, {
        v: end, duration: 1.6, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => { el.textContent = Math.round(o.v) },
      })
    })
    gsap.from('.flow__line', {
      scaleY: 0, transformOrigin: 'top', ease: 'none',
      scrollTrigger: { trigger: '.flow', start: 'top 70%', end: 'bottom 70%', scrub: true },
    })
  }, { scope: hero })

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (!archRef.current || !archExitRef.current) return
      gsap.fromTo(
        archExitRef.current,
        { opacity: 1, y: 0 },
        {
          opacity: 0,
          y: -24,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: archRef.current,
            start: 'bottom 72%',
            end: 'bottom 40%',
            scrub: 0.2,
            invalidateOnRefresh: true,
          },
        }
      )
    })
    return () => mm.revert()
  }, { scope: archRef })

  return (
    <div ref={scope}>
      <div ref={hero}>
        <section className="hero" id="s-hero" data-snap data-label="Intro">
          <div className="container hero__content">
            <h1 className="display display--xl">
              <span className="mask"><span className="h-line">Deploy Fast. Run Lean.</span></span>
              <span className="mask"><span className="h-line grad">Own Your Cloud.</span></span>
            </h1>
            <p className="lead h-sub">
              Deploy apps, Compose &amp; Swarm stacks, and databases on your own servers — powered by a lightweight Rust control plane.
            </p>
            <div className="h-cta">
              <CopyCommand command={QUICKSTART} />
            </div>
          </div>
        </section>

        <section className="container stats" data-stagger data-snap>
          {stats.map(([n, l]) => (
            <div className="stat" key={l}>
              <div className="stat__n"><span className="count" data-n={n}>0</span></div>
              <div className="stat__l">{l}</div>
            </div>
          ))}
        </section>
      </div>

      <section ref={archRef} className="container section" id="s-arch" data-snap data-label="Architecture">
        <div ref={archExitRef} className="arch-exit">
          <div className="section__head section__head--center" data-reveal>
            <h2 className="display display--md">Zero-shell control plane. Typed in Rust.</h2>
            <p className="lead">From the Axum handler that accepts a deploy to the wasmi guest that reads your container stats — the OpenOxide engine is one typed Rust codebase.</p>
          </div>
          <div className="arch" data-reveal>
            <div className="arch__track" aria-hidden="true" />
            <div className="arch__mtls">
              <span className="arch__mtls-label mono">gRPC · mTLS · :7443</span>
              <div className="arch__mtls-rail" aria-hidden="true">
                <span className="arch__mtls-dash" />
                <span className="arch__mtls-pulse" />
              </div>
            </div>
            {archPipeline.map((node, i) => (
              <div
                key={node.id}
                className={`arch__node arch__node--${i + 1}${node.core ? ' arch__node--core' : ''}`}
              >
                <div className="arch__icon">{node.icon}</div>
                <div className="arch__text">
                  <b>{node.title}</b>
                  <span className="arch__stack">{node.stack}</span>
                </div>
                {i === 0 && (
                  <div className="arch__seg arch__seg--12" aria-hidden="true">
                    <div className="arch__seg-rail">
                      <span className="arch__seg-pulse" />
                    </div>
                  </div>
                )}
                {i === 2 && (
                  <div className="arch__seg arch__seg--34" aria-hidden="true">
                    <div className="arch__seg-rail">
                      <span className="arch__seg-pulse" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="scroll-break" aria-hidden="true" />

      <WorkflowScrollytelling />

      <BenchmarkSection />

      <section className="container section" id="s-features" data-snap data-label="Features">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">Everything is backed by code, not a roadmap slide.</h2>
          <p className="lead">Every layer from the Axum control plane to the WASM host agent ships in the repository today.</p>
        </div>
        <div className="feat-grid" data-stagger>
          {features.map((f) => (
            <div className="feat-cell" key={f.t}>
              <div className="feat-cell__icon">{f.icon}</div>
              <h3 className="feat-cell__title">{f.t}</h3>
              <p>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section" id="s-flow" data-snap data-label="Flow">
        <div className="section__head" data-reveal>
          <div className="kicker"><span className="dot" />Flow</div>
          <h2 className="display display--md">From bare Linux box to live app.</h2>
        </div>
        <div className="flow">
          <div className="flow__line" />
          {flow.map(([n, t, d]) => (
            <div className="flow__step" key={n} data-reveal>
              <span className="mono flow__n">{n}</span>
              <div><h3>{t}</h3><p>{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      <FaqSection />

      <section className="container section" id="s-join" data-snap data-label="Community">
        <DiscordCTA title="Own your infrastructure. Build it with us." body="OpenOxide is young. Join the Discord community to get setup help, report rough edges, and steer what we forge next." />
      </section>
    </div>
  )
}
