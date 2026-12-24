import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import DiscordCTA from '../components/DiscordCTA.jsx'
import CopyCommand from '../components/CopyCommand.jsx'
import useReveal from '../hooks/useReveal.js'
import { COMPETITORS, rowsFor } from '../compare.js'
import { QUICKSTART } from '../constants.js'
import Overview from './Overview.jsx'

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
        OpenOxide next to Coolify, Dokploy, CapRover and Dokku: engine, license, idle RAM, builds and Compose support.
      </PageHeader>
      <section className="container section">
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
  if (!c) return <Overview /> // useSeo marks unknown routes noindex
  return (
    <div ref={scope}>
      <PageHeader centered kicker={`OpenOxide vs ${c.name}`} title={[`OpenOxide vs ${c.name}:`, c.tagline + '.']}>
        {c.summary}
      </PageHeader>

      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">Side by side</h2>
        </div>
        <div className="bench__tablewrap" data-reveal>
          <table className="bench__table">
            <thead><tr><th scope="col">Feature</th><th scope="col" className="ox">OpenOxide</th><th scope="col">{c.name}</th></tr></thead>
            <tbody>
              {rowsFor(c).map(([label, ox, them]) => (
                <tr key={label}><th scope="row">{label}</th><td className="ox">{ox}</td><td>{them}</td></tr>
              ))}
            </tbody>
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

      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">Try OpenOxide on your own server</h2>
          <p className="lead">One command installs the panel. It is free and open source (Apache-2.0).</p>
        </div>
        <div data-reveal style={{ display: 'flex', justifyContent: 'center' }}><CopyCommand command={QUICKSTART} /></div>
      </section>

      <section className="container section">
        <p className="muted small" data-reveal style={{ textAlign: 'center' }}>
          Facts about {c.name} come from its official docs and repository, checked in December 2026. Tell us on Discord if something has changed.
        </p>
        <Others current={c.slug} />
      </section>

      <section className="container section"><DiscordCTA /></section>
    </div>
  )
}
