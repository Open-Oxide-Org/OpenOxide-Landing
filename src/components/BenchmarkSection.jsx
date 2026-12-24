import { lazy, Suspense, useState } from 'react'
import { METRIC, PRODUCTS } from './benchmarkData.js'

// three.js is ~470 KB; load it only when the chart renders.
const BenchmarkChart = lazy(() => import('./BenchmarkChart.jsx'))

const ram = METRIC.values.map((v, i) => `${i === 0 ? '' : '~'}${METRIC.fmt(v)}`)

const ROWS = [
  ['Idle RAM', ...ram],
  ['Min Server RAM', '1 GB', '2 GB', '2 GB'],
  ['Runtime', 'Laravel-Rust · Axum/Tokio', 'Laravel · Livewire', 'Next.js · TypeScript'],
  ['Datastore', 'SQLite (Postgres-portable)', 'Postgres + Redis', 'Postgres + Redis'],
  ['Agent', 'static musl + wasmi', 'Sentinel + SSH', 'Docker Swarm / SSH'],
]

export default function BenchmarkSection() {
  const [selected, setSelected] = useState(null)
  const toggleSelect = (name) => setSelected((cur) => (cur === name ? null : name))

  const colClass = (i) => {
    const p = PRODUCTS[i]
    const isSel = selected === p.name
    const isDim = selected != null && !isSel
    return [
      'bench__col',
      p.highlight ? 'ox' : '',
      isSel ? 'is-selected' : '',
      isDim ? 'is-dimmed' : '',
    ].filter(Boolean).join(' ')
  }

  return (
    <section className="container section" id="benchmarks" data-snap data-label="Benchmarks">
      <div className="section__head section__head--center bench__head" data-reveal>
        <h2 className="display display--md">A lighter control plane, by design.</h2>
        <div className="bench__highlights">
          <p className="bench__takeaway">
            <span className="bench__stat mono">50 MB</span>
            <span className="muted">idle control plane RAM</span>
          </p>
          <p className="bench__ratio muted small">
            ~10× less idle RAM than Coolify · ~16× less than Dokploy
          </p>
        </div>
      </div>

      <div className="bench__grid">
        <div className="bench__left" data-reveal>
          <div className="bench__tablewrap">
            <table className="bench__table">
              <thead>
                <tr>
                  <th>Metric</th>
                  {PRODUCTS.map((p, i) => (
                    <th key={p.name} className={colClass(i)}>
                      <button
                        type="button"
                        className="bench__colbtn"
                        aria-pressed={selected === p.name}
                        onClick={() => toggleSelect(p.name)}
                      >
                        {p.name}
                        {p.highlight && <small>{p.sub}</small>}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, ...cols]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    {cols.map((val, i) => (
                      <td
                        key={i}
                        className={colClass(i)}
                        onClick={() => toggleSelect(PRODUCTS[i].name)}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bench__right" data-reveal>
          <div className="bench">
            <div className="bench__bar">
              <span className="bench__title small muted">{METRIC.label} · lower is better ({METRIC.unit})</span>
              <span className="chip mono bench__warn">Measured</span>
            </div>
            <Suspense fallback={<div className="bench3d" aria-hidden="true" />}><BenchmarkChart selected={selected} onSelect={setSelected} /></Suspense>
            <div className="bench__foot">
              <span className="bench__hint muted">Drag to orbit · Click bar to compare · Double-click to reset</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bench__sources muted small" data-reveal>
        <p>
          Idle container RAM measured via <code>docker stats</code> on fresh Ubuntu 24.04 VMs (independent Coolify &amp; Dokploy benchmark); minimum server RAM from the Coolify and Dokploy docs.
        </p>
      </div>
    </section>
  )
}
