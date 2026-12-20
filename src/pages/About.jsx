import PageHeader from '../components/PageHeader.jsx'
import useReveal from '../hooks/useReveal.js'
import { GITHUB_URL, LINKEDIN } from '../constants.js'

const scope_ok = [
  'Single-node panel — SQLite with database-backed queue, cache and sessions',
  'Linux-only agent (x86_64 and aarch64 musl builds)',
  'Docker Engine required on target servers (Snap Docker is rejected)',
  'Root or working sudo needed for server setup',
  'Realtime logs and terminals need the Reverb / WebSocket ports reachable',
  'Backups go to S3-compatible destinations only',
]
const principles = [
  ['Typed over stringly', 'Every OS, Docker, Git and build operation inside the engine is a typed Rust builder — whatever language your app uses. If a method is missing, we report it — we do not paste in a shell string.'],
  ['Dumb agent, smart modules', 'The openoxide-host binary only offers primitives. Behaviour lives in sha256-verified wasmi modules with fuel and memory limits.'],
  ['Honest scope', 'The current release is built on laravel-rust 0.4, a pre-1.0 framework. Expect rough edges and API churn — we would rather tell you now.'],
]
const team = [
  { name: 'Kumar Baibhav', role: 'Co-creator', url: LINKEDIN.kumar, init: 'KB' },
  { name: 'Anand Dubey', role: 'Co-creator', url: LINKEDIN.anand, init: 'AD' },
  { name: 'Aashish Panchal', role: 'Core Team', url: LINKEDIN.aashish, init: 'AP' },
  { name: 'Rana Dolui', role: 'Core Team', url: LINKEDIN.rana, init: 'RD' },
]

export default function About() {
  const scope = useReveal()
  return (
    <div ref={scope}>
      <PageHeader centered title={['Built in Rust.', 'Designed to stay lean.']}>
        We wanted a fast, modern self-hosted PaaS experience with a backend we could trust under load — so we built the control panel,
        the agent and the builders in Rust, and kept the interface in React.
      </PageHeader>

      <section className="container section grid grid--2">
        <div data-reveal>
          <h2 className="display display--sm">Why we built it</h2>
          <p>Self-hosting should not mean babysitting a pile of shell scripts. OpenOxide models servers, builds and deploys as typed code — the engine is Rust: the panel on Axum 0.8 and Tokio, migrations as 62 forward-only Rust schema files, secrets encrypted at rest. The apps you deploy can be Node.js, Python, Go, PHP, Java, Ruby, Rust, static sites or any Docker image.</p>
          <p>On your servers runs <span className="mono hl">openoxide-host</span>, a static musl binary that embeds a wasmi WebAssembly runtime. The panel pushes modules over gRPC with mTLS — directly, through a NAT-friendly dial-out tunnel on port 7443, or via russh SSH when the agent is down.</p>
          <p>The result: a single typed Rust engine from the deploy button to the container stats stream.</p>
        </div>
        <div className="about-code" data-reveal>
          <div className="about-code__head mono small">crates/</div>
          <pre className="mono">{`os            system ops · ssh · docker · git
builder       dockerfile · nixpacks · railpack
platform      backups · traefik · mTLS CA
dns           7 provider clients
agent_grpc    protocol · tunnel handshake
host_runner   openoxide-host (musl · wasmi)
sh_macros     sh! → typed command IR
wasm_monitor  guest module (wasm32)`}</pre>
        </div>
      </section>

      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">How we build</h2>
        </div>
        <div className="feat-grid about-principles" data-stagger>
          {principles.map(([t, d]) => (
            <div className="feat-cell" key={t}>
              <h3 className="feat-cell__title">{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">What this beta honestly is.</h2>
          <p className="lead">No hype. Here are the edges you should know about before you install.</p>
        </div>
        <ul className="scope" data-stagger>
          {scope_ok.map((s) => <li key={s}><span className="mono">→</span><span>{s}</span></li>)}
        </ul>
      </section>

      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">The team behind it.</h2>
        </div>
        <div className="about-team" data-stagger>
          {team.map((m) => (
            <div key={m.name} className="about-member">
              <div className="about-member__init mono">{m.init}</div>
              <h3>{m.name}</h3>
              <p className="muted">{m.role} · OpenOxide</p>
              <a className="link about-member__link" href={m.url} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
          ))}
        </div>
        <div className="repo-note" data-reveal>
          <p className="muted small">
            Explore the OpenOxide source code on{' '}
            <a className="link" href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a>.
          </p>
        </div>
      </section>
    </div>
  )
}
