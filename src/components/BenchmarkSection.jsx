import { useState } from 'react'
import BenchmarkChart, { METRICS, PRODUCTS } from './BenchmarkChart.jsx'
import SpotlightCard from './SpotlightCard.jsx'

const keys = Object.keys(METRICS)
const stack = [
  'Rust · Axum 0.8 + Tokio · SQLite · static musl agent (wasmi)',
  'PHP / Laravel control plane',
  'Next.js + Postgres + Redis',
]

export default function BenchmarkSection() {
  const [metric, setMetric] = useState('ram')
  const m = METRICS[metric]
  const best = Math.min(...m.values)
  return (
    <section className="container section" id="benchmarks" data-snap data-label="Benchmarks">
      <div className="section__head" data-reveal>
        <div className="kicker"><span className="dot" />Benchmark &amp; Architecture Comparison</div>
        <h2 className="display display--md">A lighter control plane, by design.</h2>
        <p className="lead">Rust on Axum + Tokio with SQLite and a static musl agent, against PHP/Laravel (Coolify) and Next.js + Postgres + Redis (Dokploy).</p>
      </div>

      <div className="bench" data-reveal>
        <div className="bench__bar">
          <div className="tabs" role="tablist">
            {keys.map((k) => (
              <button key={k} role="tab" aria-selected={metric === k} className={`tab ${metric === k ? 'is-on' : ''}`} onClick={() => setMetric(k)}>{METRICS[k].label}</button>
            ))}
          </div>
          <span className="chip mono bench__warn">OpenOxide: Dummy / Placeholder Beta Data</span>
        </div>
        <p className="muted small bench__note">{m.note} · lower is better · unit: {m.unit}</p>
        <BenchmarkChart metric={metric} />
        <p className="muted small center">Move your pointer over the chart to orbit.</p>
      </div>

      <div className="grid grid--3 bench__cards" data-stagger>
        {PRODUCTS.map((p, i) => (
          <SpotlightCard key={p.name} className={p.placeholder ? 'bcard bcard--ox' : 'bcard'}>
            <div className="bcard__top">
              <h3>{p.name}</h3>
              {p.placeholder && <span className="chip mono">Placeholder</span>}
            </div>
            <div className="bcard__val" style={{ color: p.placeholder ? 'var(--rust-2)' : undefined }}>{m.fmt(m.values[i])}</div>
            <p className="muted small">{stack[i]}</p>
            {m.values[i] === best && <span className="bcard__best mono">lowest</span>}
          </SpotlightCard>
        ))}
      </div>

      <div className="tablewrap" data-reveal>
        <table className="bt">
          <thead>
            <tr><th>Metric</th><th className="ox">OpenOxide <small>placeholder</small></th><th>Coolify</th><th>Dokploy</th></tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k}>
                <td>{METRICS[k].label}</td>
                {METRICS[k].values.map((v, i) => <td key={i} className={i === 0 ? 'ox' : ''}>{i === 0 ? '~' : '~'}{METRICS[k].fmt(v)}</td>)}
              </tr>
            ))}
            <tr><td>Runtime</td><td className="ox">Rust · Axum/Tokio</td><td>PHP / Laravel</td><td>Next.js</td></tr>
            <tr><td>Datastore</td><td className="ox">SQLite (Postgres-portable)</td><td>Postgres</td><td>Postgres + Redis</td></tr>
            <tr><td>Server agent</td><td className="ox">static musl + wasmi</td><td>SSH-driven</td><td>Docker / SSH</td></tr>
          </tbody>
        </table>
      </div>
      <p className="muted small" style={{ marginTop: 14 }} data-reveal>
        Coolify and Dokploy figures are approximate idle measurements (Coolify ~460–520 MiB RAM). OpenOxide values are dummy placeholders for Beta v0.01 and will be replaced with real benchmarks.
      </p>
    </section>
  )
}
