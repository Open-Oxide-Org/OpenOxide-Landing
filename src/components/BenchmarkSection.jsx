import { useState } from 'react'
import BenchmarkChart, { METRIC, PRODUCTS } from './BenchmarkChart.jsx'

const ram = METRIC.values.map((v, i) => `${i === 0 ? '' : '~'}${METRIC.fmt(v)}`)

const SRC = {
  test: 'https://dev.to/fabwaseem/coolify-vs-dokploy-in-2026-resource-usage-tested-on-identical-vms-52c3',
  coolify: 'https://coolify.io/docs/get-started/installation',
  dokploy: 'https://docs.dokploy.com/docs/core/installation',
}

const Ext = ({ href, children }) => (
  <a className="link" href={href} target="_blank" rel="noreferrer">{children}</a>
)

const ROWS = [
  ['Idle RAM', ...ram],
  ['Min Server RAM', 'Not published yet', '2 GB', '2 GB'],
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
      <div className="bench__grid">
        <div className="bench__left" data-reveal>
          <div className="bench__head">
            <h2 className="display display--md">A lighter control plane, by design.</h2>
            <div className="bench__highlights">
              <p className="bench__takeaway">
                <span className="bench__stat mono">50 MB</span>
                <span className="muted">measured on Beta v-0.1.20</span>
              </p>
              <p className="bench__ratio muted small">
                ~10× less idle RAM than Coolify · ~16× less than Dokploy
              </p>
            </div>
          </div>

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
              <span className="chip mono bench__warn">Measured · Beta v-0.1.20</span>
            </div>
            <BenchmarkChart selected={selected} onSelect={setSelected} />
          </div>
        </div>
      </div>

      <div className="bench__sources muted small" data-reveal>
        <p>
          <b>Measured idle container RAM:</b> Coolify 4.4.6 ~460–520 MiB (shown as ~490) and Dokploy 0.30.8 ~831 MiB, from
          {' '}<Ext href={SRC.test}>Waseem Anjum, “Coolify vs Dokploy in 2026: Resource Usage Tested on Identical VMs” (DEV Community)</Ext>:
          docker stats on fresh Ubuntu 24.04 VMs (2 vCPU, 4 GB, emulated), no apps deployed. OpenOxide's 50 MB was measured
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
