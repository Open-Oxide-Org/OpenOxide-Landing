import BenchmarkChart, { METRIC, PRODUCTS } from './BenchmarkChart.jsx'
import SpotlightCard from './SpotlightCard.jsx'

const stack = [
  'Rust · Axum 0.8 + Tokio · SQLite · static musl agent (wasmi)',
  'PHP / Laravel control plane',
  'Next.js + Postgres + Redis',
]
const ram = METRIC.values.map((v, i) => `${i === 0 ? '' : '~'}${METRIC.fmt(v)}`)

export default function BenchmarkSection() {
  const best = Math.min(...METRIC.values)
  return (
    <section className="container section" id="benchmarks" data-snap data-label="Benchmarks">
      <div className="section__head" data-reveal>
        <div className="kicker"><span className="dot" />Benchmark &amp; Architecture Comparison</div>
        <h2 className="display display--md">A lighter control plane, by design.</h2>
        <p className="lead">Rust on Axum + Tokio with SQLite and a static musl agent, against PHP/Laravel (Coolify) and Next.js + Postgres + Redis (Dokploy).</p>
      </div>

      <div className="bench" data-reveal>
        <div className="bench__bar">
          <h3 className="bench__title">{METRIC.label} consumption</h3>
          <span className="chip mono bench__warn">OpenOxide: Measured · Beta v0.01</span>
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
              {p.highlight && <span className="chip mono">Beta v0.01</span>}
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
            <tr><th>Compare</th><th className="ox">OpenOxide <small>Beta v0.01</small></th><th>Coolify</th><th>Dokploy</th></tr>
          </thead>
          <tbody>
            <tr><td>{METRIC.label}</td>{ram.map((v, i) => <td key={i} className={i === 0 ? 'ox' : ''}>{v}</td>)}</tr>
            <tr><td>Runtime</td><td className="ox">Rust · Axum/Tokio</td><td>PHP / Laravel</td><td>Next.js</td></tr>
            <tr><td>Datastore</td><td className="ox">SQLite (Postgres-portable)</td><td>Postgres</td><td>Postgres + Redis</td></tr>
            <tr><td>Server agent</td><td className="ox">static musl + wasmi</td><td>SSH-driven</td><td>Docker / SSH</td></tr>
          </tbody>
        </table>
      </div>
      <p className="muted small" style={{ marginTop: 14 }} data-reveal>
        OpenOxide's figure was measured on Beta v0.01. Coolify and Dokploy figures are approximate idle RAM (Coolify ~460–520 MB).
      </p>
    </section>
  )
}
