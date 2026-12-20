import BenchmarkChart, { METRIC, PRODUCTS } from './BenchmarkChart.jsx'
import SpotlightCard from './SpotlightCard.jsx'

const stack = [
  'Rust · Axum 0.8 + Tokio · SQLite · static musl agent (wasmi)',
  'PHP / Laravel control plane',
  'Next.js + Postgres',
]
const ram = METRIC.values.map((v, i) => `${i === 0 ? '' : '~'}${METRIC.fmt(v)}`)
const SRC = {
  test: 'https://dev.to/fabwaseem/coolify-vs-dokploy-in-2026-resource-usage-tested-on-identical-vms-52c3',
  coolify: 'https://coolify.io/docs/get-started/installation',
  dokploy: 'https://docs.dokploy.com/docs/core/installation',
}
const Ext = ({ href, children }) => <a className="link" href={href} target="_blank" rel="noreferrer">{children}</a>

export default function BenchmarkSection() {
  const best = Math.min(...METRIC.values)
  return (
    <section className="container section" id="benchmarks" data-snap data-label="Benchmarks">
      <div className="section__head" data-reveal>
        <div className="kicker"><span className="dot" />Benchmark &amp; Architecture Comparison</div>
        <h2 className="display display--md">A lighter control plane, by design.</h2>
        <p className="lead">Rust on Axum + Tokio with SQLite and a static musl agent, against PHP/Laravel (Coolify) and Next.js + Postgres (Dokploy).</p>
      </div>

      <div className="bench" data-reveal>
        <div className="bench__bar">
          <h3 className="bench__title">{METRIC.label} consumption</h3>
          <span className="chip mono bench__warn">OpenOxide: Measured · Beta v-0.1.20</span>
        </div>
        <p className="muted small bench__note">{METRIC.note} · lower is better · unit: {METRIC.unit}</p>
        <BenchmarkChart />
        <p className="muted small center">Move your pointer over the chart to orbit.</p>
      </div>

      <div className="grid grid--3 bench__cards" data-stagger>
        {PRODUCTS.map((p, i) => (
          <SpotlightCard key={p.name} className={p.highlight ? 'bcard bcard--ox' : 'bcard'}>
            <div className="bcard__top">
              <h3>{p.name}</h3>
              {p.highlight && <span className="chip mono">Beta v-0.1.20</span>}
            </div>
            <div className="bcard__val" style={{ color: p.highlight ? 'var(--rust-2)' : undefined }}>{ram[i]}</div>
            <p className="muted small">{stack[i]}</p>
            {METRIC.values[i] === best && <span className="bcard__best mono">lowest</span>}
          </SpotlightCard>
        ))}
      </div>

      <div className="tablewrap" data-reveal>
        <table className="bt">
          <thead>
            <tr><th>Compare</th><th className="ox">OpenOxide <small>Beta v-0.1.20</small></th><th>Coolify</th><th>Dokploy</th></tr>
          </thead>
          <tbody>
            <tr><td>{METRIC.label} (measured)</td>{ram.map((v, i) => <td key={i} className={i === 0 ? 'ox' : ''}>{v}</td>)}</tr>
            <tr><td>Official minimum server RAM</td><td className="ox">Not published yet</td><td>2 GB</td><td>2 GB</td></tr>
            <tr><td>Runtime</td><td className="ox">Rust · Axum/Tokio</td><td>PHP / Laravel</td><td>Next.js</td></tr>
            <tr><td>Datastore</td><td className="ox">SQLite (Postgres-portable)</td><td>Postgres + Redis</td><td>Postgres</td></tr>
            <tr><td>Server agent</td><td className="ox">static musl + wasmi</td><td>SSH-driven</td><td>Docker / SSH</td></tr>
          </tbody>
        </table>
      </div>
      <div className="bench__sources muted small" data-reveal>
        <p>
          <b>Measured idle container RAM:</b> Coolify 4.4.6 ~460–520 MiB (shown as ~490) and Dokploy 0.30.8 ~831 MiB, from
          {' '}<Ext href={SRC.test}>Waseem Anjum, “Coolify vs Dokploy in 2026: Resource Usage Tested on Identical VMs” (DEV Community)</Ext>:
          docker stats on fresh Ubuntu 24.04 VMs (2 vCPU, 4 GB, emulated), no apps deployed. OpenOxide's 80 MB was measured
          by our team on Beta v-0.1.20 and was not part of that test. Sources report MiB; we label the figures MB.
        </p>
        <p>
          <b>Official minimum server RAM</b> is a sizing requirement, not idle usage:
          {' '}<Ext href={SRC.coolify}>Coolify docs</Ext> (2 GB) and <Ext href={SRC.dokploy}>Dokploy docs</Ext> (2 GB).
          Idle figures vary by version and method, and some other reviews report different numbers.
        </p>
      </div>
    </section>
  )
}
