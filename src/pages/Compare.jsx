import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import DiscordCTA from '../components/DiscordCTA.jsx'
import CopyCommand from '../components/CopyCommand.jsx'
import useReveal from '../hooks/useReveal.js'
import FaqSection from '../components/FaqSection.jsx'
import { COMPETITORS, MATRIX, rowsFor } from '../compare.js'
import { QUICKSTART } from '../constants.js'
import NotFound from './NotFound.jsx'

function Others({ current }) {
  return (
    <p className="muted small" data-reveal style={{ textAlign: 'center' }}>
      More comparisons:{' '}
      {COMPETITORS.filter((c) => c.slug !== current).map((c, i) => (
        <span key={c.slug}>{i > 0 && ' · '}<Link className="link" to={`/compare/${c.slug}`}>OpenOxide vs {c.name}</Link></span>
      ))}
      {' · '}<Link className="link" to="/compare">All self-hosted PaaS compared</Link>
    </p>
  )
}

export function CompareIndex() {
  const scope = useReveal()
  return (
    <div ref={scope}>
      <PageHeader centered kicker="Compare" title={['Self-hosted PaaS,', 'compared honestly.']}>
        OpenOxide next to Coolify, Dokploy, CapRover and Dokku: engine, license, resources, builders, databases and networking, from each project's own docs.
      </PageHeader>
      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">At a glance</h2>
        </div>
        <div className="bench__tablewrap" data-reveal>
          <table className="bench__table compare-table compare-table--matrix">
            <thead><tr><th scope="col">Feature</th><th scope="col" className="ox">OpenOxide</th>{COMPETITORS.map((c) => <th scope="col" key={c.slug}>{c.name}</th>)}</tr></thead>
            <tbody>
              {MATRIX.map(([label, ...vals]) => (
                <tr key={label}><th scope="row">{label}</th>{vals.map((v, i) => <td key={i} className={i === 0 ? 'ox' : undefined}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">Detailed comparisons</h2>
        </div>
        <div className="feat-grid compare-grid" data-stagger>
          {COMPETITORS.map((c) => (
            <Link className="feat-cell" key={c.slug} to={`/compare/${c.slug}`}>
              <h2 className="feat-cell__title">OpenOxide vs {c.name}</h2>
              <p>{c.summary}</p>
              <span className="link small">Read the comparison →</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="container section"><DiscordCTA title="Moving from another panel?" body="Tell us what you run today and we will help you plan the move to OpenOxide." /></section>
    </div>
  )
}

export default function Compare() {
  const { slug } = useParams()
  const c = COMPETITORS.find((x) => x.slug === slug)
  const scope = useReveal()
  if (!c) return <NotFound />
  return (
    <div ref={scope}>
      <PageHeader centered kicker={`OpenOxide vs ${c.name}`} title={[`OpenOxide vs ${c.name}:`, c.tagline + '.']}>
        {c.summary}
      </PageHeader>

      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">The short answer</h2>
          <p className="lead">{c.verdict}</p>
        </div>
      </section>

      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">OpenOxide vs {c.name}, feature by feature</h2>
        </div>
        <div className="bench__tablewrap" data-reveal>
          <table className="bench__table compare-table">
            <thead><tr><th scope="col">Feature</th><th scope="col" className="ox">OpenOxide</th><th scope="col">{c.name}</th></tr></thead>
            {rowsFor(c).map((g) => (
              <tbody key={g.name}>
                <tr className="compare-table__group"><th scope="rowgroup" colSpan={3}>{g.name}</th></tr>
                {g.rows.map(([label, ox, them]) => (
                  <tr key={label}><th scope="row">{label}</th><td className="ox">{ox}</td><td>{them}</td></tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <section className="container section grid grid--2">
        <div data-reveal>
          <h2 className="display display--sm">Pick {c.name} if…</h2>
          <ul className="scope">{c.pickThem.map((s) => <li key={s}><span className="mono">→</span><span>{s}</span></li>)}</ul>
        </div>
        <div data-reveal>
          <h2 className="display display--sm">Pick OpenOxide if…</h2>
          <ul className="scope">{c.pickUs.map((s) => <li key={s}><span className="mono">→</span><span>{s}</span></li>)}</ul>
        </div>
      </section>

      <FaqSection items={c.faq.map(([q, a]) => ({ q, a }))} title={`OpenOxide vs ${c.name}: questions`} lead="Straight answers, including where the other tool is ahead." snap={false} />

      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">Try OpenOxide on your own server</h2>
          <p className="lead">One command installs the panel. It is free and open source (Apache-2.0).</p>
        </div>
        <div data-reveal style={{ display: 'flex', justifyContent: 'center' }}><CopyCommand command={QUICKSTART} /></div>
      </section>

      <section className="container section">
        <p className="muted small" data-reveal style={{ textAlign: 'center' }}>
          Facts about {c.name} come from its official docs, README and license file, checked in December 2026. Rows we could not verify are left out.
          OpenOxide RAM figures are measured by the OpenOxide team. Tell us on Discord if something has changed.
        </p>
        <Others current={c.slug} />
      </section>

      <section className="container section"><DiscordCTA /></section>
    </div>
  )
}
