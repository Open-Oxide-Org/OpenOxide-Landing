import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import DiscordCTA from '../components/DiscordCTA.jsx'
import CopyCommand from '../components/CopyCommand.jsx'
import useReveal from '../hooks/useReveal.js'
import { QUICKSTART } from '../constants.js'

function Section({ h, items, list, steps }) {
  return (
    <section className="container section">
      <div className="section__head section__head--center" data-reveal>
        <h2 className="display display--md">{h}</h2>
      </div>
      {items && (
        <div className={`feat-grid${items.length % 3 ? ' compare-grid' : ''}`} data-stagger>
          {items.map(([t, d]) => (
            <div className="feat-cell" key={t}><h3 className="feat-cell__title">{t}</h3><p>{d}</p></div>
          ))}
        </div>
      )}
      {list && <ul className="scope" data-stagger>{list.map((s) => <li key={s}><span className="mono">→</span><span>{s}</span></li>)}</ul>}
      {steps && (
        <ol className="scope" data-stagger>
          {steps.map(([t, d], i) => (
            <li key={t}><span className="mono">{String(i + 1).padStart(2, '0')}</span><span><strong>{t}.</strong> {d}</span></li>
          ))}
        </ol>
      )}
    </section>
  )
}

// Renders one entry of CONTENT_PAGES (src/content.js).
export default function ContentPage({ page }) {
  const scope = useReveal()
  return (
    <div ref={scope}>
      <PageHeader centered kicker={page.kicker} title={page.title}>{page.lead}</PageHeader>
      {page.links && (
        <section className="container section">
          <div className="feat-grid compare-grid" data-stagger>
            {page.links.map((l) => (
              <Link className="feat-cell" key={l.to} to={l.to}>
                <h2 className="feat-cell__title">Self-hosted {l.name} alternative</h2>
                <p>{l.lead}</p>
                <span className="link small">Read more →</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {page.sections.map((s) => <Section key={s.h} {...s} />)}
      <section className="container section">
        <div className="section__head section__head--center" data-reveal>
          <h2 className="display display--md">Try OpenOxide on your own server</h2>
          <p className="lead">One command installs the panel. It is free and open source (Apache-2.0).</p>
        </div>
        <div data-reveal style={{ display: 'flex', justifyContent: 'center' }}><CopyCommand command={QUICKSTART} /></div>
        <p className="muted small" data-reveal style={{ textAlign: 'center', marginTop: 32 }}>
          <Link className="link" to="/features">Features</Link>{' · '}
          <Link className="link" to="/security">Security</Link>{' · '}
          <Link className="link" to="/compare">Compare</Link>{' · '}
          <Link className="link" to="/alternatives">Alternatives</Link>{' · '}
          <Link className="link" to="/roadmap">Roadmap</Link>
        </p>
      </section>
      <section className="container section"><DiscordCTA /></section>
    </div>
  )
}
