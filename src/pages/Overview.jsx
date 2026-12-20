import { Fragment, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
// HeroScene (Three.js background) is removed for now; src/components/HeroScene.jsx is kept for later.
import CopyCommand from '../components/CopyCommand.jsx'
import DiscordCTA from '../components/DiscordCTA.jsx'
import SpotlightCard from '../components/SpotlightCard.jsx'
import FaqSection from '../components/FaqSection.jsx'
import WorkflowScrollytelling from '../components/WorkflowScrollytelling.jsx'
import BenchmarkSection from '../components/BenchmarkSection.jsx'
import useReveal from '../hooks/useReveal.js'
import { QUICKSTART } from '../constants.js'

const stats = [
  ['62', 'forward-only engine migrations'],
  ['6', 'Git sources'],
  ['6', 'typed builders'],
  ['12', 'notification channels'],
]

const archPipeline = [
  { idx: '01', title: 'Panel UI', stack: 'React 19 · Inertia v3' },
  { idx: '02', title: 'Panel · Rust', stack: 'Axum 0.8 · Tokio · SQLite', core: true, linkLabel: 'gRPC · mTLS · :7443' },
  { idx: '03', title: 'openoxide-host', stack: 'static musl · wasmi' },
  { idx: '04', title: 'Docker Engine', stack: 'containers · compose · swarm' },
]

const features = [
  { t: 'Axum + Tokio core', d: 'The panel runs on laravel-rust 0.2 over Axum 0.8 and Tokio — SQLite by default, written to stay portable to Postgres. Secrets are encrypted at rest.', tag: 'rust' },
  { t: 'Typed builders, no shell soup', d: 'crates/os, crates/builder and the sh! IR macro describe every Docker, Git and systemd operation once — then run it locally, over SSH or through the agent.', tag: 'crates/os' },
  { t: 'openoxide-host agent', d: 'A deliberately dumb static musl binary running a wasmi WebAssembly runtime. Behaviour ships as sha256-verified WASM modules with fuel and memory caps.', tag: 'wasmi' },
  { t: 'gRPC over mTLS', d: 'The panel is its own CA (rcgen). Agents behind NAT dial out on port 7443 — no inbound ports — with russh SSH as the fallback executor.', tag: 'mTLS' },
  { t: 'Six builders, six Git sources', d: 'Build with Dockerfile, Nixpacks, Railpack, Static, Heroku or Paketo buildpacks from GitHub, GitLab, Gitea, Bitbucket, custom Git and Docker registries.', tag: 'deploy' },
  { t: 'Stacks & managed databases', d: 'Docker Compose and Swarm stacks, plus PostgreSQL (pgvector), MySQL, MariaDB, MongoDB, Redis and libSQL — with S3-compatible backups.', tag: 'data' },
  { t: 'Traefik, TLS & DNS', d: 'Automatic Traefik routing, certificate issue/renew, and 7 DNS providers: Cloudflare, Hostinger, Infomaniak, OVH, Porkbun, Route 53, Spaceship.', tag: 'edge' },
  { t: 'Vault & notifications', d: 'HashiCorp Vault / OpenBao references resolved at deploy time, and 12 notification channels from Slack and Discord to ntfy and SMS.', tag: 'ops' },
  { t: 'A UI that shows the system', d: 'React 19 + TypeScript + Inertia v3 + Tailwind CSS 4, with React Flow topology, xterm terminals and live logs over WebSockets.', tag: 'ui' },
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

  return (
    <div ref={scope}>
      <div ref={hero}>
        <section className="hero" id="s-hero" data-snap data-label="Intro">
          <div className="container hero__content">
            <h1 className="display display--xl">
              <span className="mask"><span className="h-line">Own your cloud.</span></span>
              <span className="mask"><span className="h-line grad">Deploy at Rust speed.</span></span>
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

      <section className="container section" id="s-arch" data-snap data-label="Architecture">
        <div className="section__head section__head--center" data-reveal>
          <div className="kicker"><span className="dot" />Architecture</div>
          <h2 className="display display--md">Zero-shell control plane. Typed in Rust.</h2>
          <p className="lead">From the Axum handler that accepts a deploy to the wasmi guest that reads your container stats — the OpenOxide engine is one typed Rust codebase.</p>
        </div>
        <div className="arch" data-reveal>
          {archPipeline.map((node, i) => (
            <Fragment key={node.idx}>
              <div className={`arch__node${node.core ? ' arch__node--core' : ''}`}>
                <div className="arch__meta">
                  <span className="mono arch__idx">{node.idx}</span>
                  {node.core && <span className="arch__pulse" aria-hidden="true" />}
                </div>
                <div className="arch__rule" />
                <b>{node.title}</b>
                <span className="arch__stack">{node.stack}</span>
              </div>
              {i < archPipeline.length - 1 && (
                <div
                  className={`arch__link${node.linkLabel ? ' arch__link--mtls' : ''}`}
                  aria-hidden={node.linkLabel ? undefined : true}
                >
                  <div className="arch__link-meta">
                    {node.linkLabel && <em>{node.linkLabel}</em>}
                  </div>
                  <i />
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </section>

      <WorkflowScrollytelling />

      <BenchmarkSection />

      <section className="container section" id="s-features" data-snap data-label="Features">
        <div className="section__head" data-reveal>
          <div className="kicker"><span className="dot" />What's in Beta v-0.1.20</div>
          <h2 className="display display--md">Everything is backed by code, not a roadmap slide.</h2>
        </div>
        <div className="grid grid--3" data-stagger>
          {features.map((f) => (
            <SpotlightCard key={f.t}>
              <span className="chip mono">{f.tag}</span>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </SpotlightCard>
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
        <DiscordCTA title="Own your infrastructure. Build it with us." body="Beta v-0.1.20 is young. Join the Discord community to get setup help, report rough edges, and steer what we forge next." />
      </section>
    </div>
  )
}
