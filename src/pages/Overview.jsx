import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
// HeroScene (Three.js background) is removed for now; src/components/HeroScene.jsx is kept for later.
import CopyCommand from '../components/CopyCommand.jsx'
import DiscordCTA from '../components/DiscordCTA.jsx'
import SpotlightCard from '../components/SpotlightCard.jsx'
import FaqSection from '../components/FaqSection.jsx'
import BenchmarkSection from '../components/BenchmarkSection.jsx'
import useReveal from '../hooks/useReveal.js'
import { QUICKSTART, DISCORD_URL, GITHUB_URL } from '../constants.js'
import { DiscordIcon } from '../components/Navbar.jsx'

const stats = [
  ['62', 'forward-only engine migrations'],
  ['6', 'Git sources'],
  ['6', 'typed builders'],
  ['12', 'notification channels'],
]

const features = [
  { t: 'Axum + Tokio core', d: 'The panel runs on laravel-rust 0.2 over Axum 0.8 and Tokio — SQLite by default, written to stay portable to Postgres. Secrets are encrypted at rest.', tag: 'rust' },
  { t: 'Typed builders, no shell soup', d: 'crates/os, crates/builder and the sh! IR macro describe every Docker, Git and systemd operation once — then run it locally, over SSH or through the agent.', tag: 'crates/os' },
  { t: 'openoxide-host agent', d: 'A deliberately dumb static musl binary running a wasmi WebAssembly runtime. Behaviour ships as sha256-verified WASM modules with fuel and memory caps.', tag: 'wasmi' },
  { t: 'gRPC over mTLS', d: 'The panel is its own CA (rcgen). Agents behind NAT dial out on port 7443 — no inbound ports — with russh SSH as the fallback executor.', tag: 'mTLS' },
  { t: 'Any language, six builders', d: 'Node.js, Python, Go, PHP, Java, Ruby, Rust or plain static sites — built with Dockerfile, Nixpacks, Railpack, Static, Heroku or Paketo buildpacks. Sources: GitHub, GitLab, Gitea, Bitbucket, custom Git and Docker images.', tag: 'deploy' },
  { t: 'Stacks & managed databases', d: 'Docker Compose and Swarm stacks, plus PostgreSQL (pgvector), MySQL, MariaDB, MongoDB, Redis and libSQL — with S3-compatible backups.', tag: 'data' },
  { t: 'Traefik, TLS & DNS', d: 'Automatic Traefik routing, certificate issue/renew, and 7 DNS providers: Cloudflare, Hostinger, Infomaniak, OVH, Porkbun, Route 53, Spaceship.', tag: 'edge' },
  { t: 'Vault & notifications', d: 'HashiCorp Vault / OpenBao references resolved at deploy time, and 12 notification channels from Slack and Discord to ntfy and SMS.', tag: 'ops' },
  { t: 'A UI that shows the system', d: 'React 19 + TypeScript + Inertia v3 + Tailwind CSS 4, with React Flow topology, xterm terminals and live logs over WebSockets.', tag: 'ui' },
]

const flow = [
  ['01', 'Connect', 'Install the panel, add a server. It bootstraps the OpenOxide agent (a Rust binary) over SSH and issues an mTLS cert.'],
  ['02', 'Build', 'Pick a Git source and a builder — any language or framework. The engine plans it as a typed build spec.'],
  ['03', 'Ship', 'Container, Compose or Swarm stack goes live behind Traefik with TLS. Failures auto-restore.'],
  ['04', 'Observe', 'Live logs, terminals, HTTP analytics and WASM-powered host metrics — all in one panel.'],
]

export default function Overview() {
  const scope = useReveal()
  const hero = useRef(null)

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    tl.from('.h-kicker', { y: 14, opacity: 0, duration: 0.6 })
      .from('.h-line', { yPercent: 115, duration: 1.1, stagger: 0.12 }, '-=0.3')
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
            <div className="kicker h-kicker"><span className="dot" />Beta v0.01 · any stack · engine built in Rust</div>
            <h1 className="display display--xl">
              <span className="mask"><span className="h-line">Deploy any stack.</span></span>
              <span className="mask"><span className="h-line grad">Engine built in Rust.</span></span>
            </h1>
            <p className="lead h-sub">
              OpenOxide is a self-hosted PaaS control panel. Ship Node.js, Python, Go, PHP, Java, Ruby, Rust, static sites,
              Docker images, Compose and Swarm stacks — any language or framework — through Dockerfile, Nixpacks, Railpack or
              Heroku / Paketo buildpacks. Only the OpenOxide engine is Rust: an Axum + Tokio control plane, a static musl
              agent running WebAssembly, and typed builders.
            </p>
            <div className="h-cta">
              <CopyCommand command={QUICKSTART} />
              <div className="row">
                <a className="btn btn--discord" href={DISCORD_URL} target="_blank" rel="noreferrer"><DiscordIcon /> Join our Discord Community</a>
                <Link className="btn btn--ghost" to="/about">How it's built</Link>
                <a className="btn btn--ghost" href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a>
              </div>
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
        <div className="section__head" data-reveal>
          <div className="kicker"><span className="dot" />Architecture</div>
          <h2 className="display display--md">Your apps in any language. An engine built in Rust.</h2>
          <p className="lead">You deploy any stack. The OpenOxide engine itself — from the Axum handler that accepts a deploy to the wasmi guest that reads your container stats — is one typed Rust codebase.</p>
        </div>
        <div className="arch" data-reveal>
          <div className="arch__node arch__node--ui"><b>Panel UI</b><span>React 19 · Inertia v3</span></div>
          <div className="arch__link"><i /></div>
          <div className="arch__node arch__node--core"><b>Panel · built in Rust</b><span>Axum 0.8 · Tokio · SQLite</span></div>
          <div className="arch__link"><i /><em>gRPC · mTLS · :7443</em></div>
          <div className="arch__node"><b>openoxide-host</b><span>static musl · wasmi</span></div>
          <div className="arch__link"><i /></div>
          <div className="arch__node"><b>Docker Engine</b><span>your apps · any language</span></div>
        </div>
      </section>

      <BenchmarkSection />

      <section className="container section" id="s-features" data-snap data-label="Features">
        <div className="section__head" data-reveal>
          <div className="kicker"><span className="dot" />What's in Beta v0.01</div>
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
        <DiscordCTA title="Deploy any stack. Build it with us." body="Beta v0.01 is young. Join the Discord community to get setup help, report rough edges, and steer what we forge next." />
      </section>
    </div>
  )
}
