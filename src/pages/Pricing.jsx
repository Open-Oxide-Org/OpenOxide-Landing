import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import SpotlightCard from '../components/SpotlightCard.jsx'
import DiscordCTA from '../components/DiscordCTA.jsx'
import { DiscordIcon } from '../components/Navbar.jsx'
import useReveal from '../hooks/useReveal.js'
import { DISCORD_URL, QUICKSTART } from '../constants.js'

export default function Pricing() {
  const scope = useReveal()
  return (
    <div ref={scope}>
      <PageHeader kicker="Pricing" title={['Free to run.', 'Pay only for help.']}>
        The OpenOxide control panel is free in its current beta release. Need faster answers or custom WASM modules? There are tiers for that.
      </PageHeader>

      <section className="container section grid grid--3 pricing" data-stagger>
        <SpotlightCard className="plan plan--hot">
          <span className="chip mono">Current Beta</span>
          <h3>Self-Hosted Beta</h3>
          <div className="price">$0<small> / forever</small></div>
          <p className="muted">The full panel and openoxide-host agent on your own servers.</p>
          <ul>
            <li>Axum + Tokio panel, SQLite storage</li>
            <li>6 Git sources · 6 typed builders</li>
            <li>Compose & Swarm stacks, managed DBs</li>
            <li>Traefik, TLS, 7 DNS providers</li>
            <li>Vault / OpenBao · 12 notification channels</li>
            <li>Community support on Discord</li>
          </ul>
          <code className="mono small plan__cmd">{QUICKSTART}</code>
          <Link className="btn btn--primary" to="/">Get started</Link>
        </SpotlightCard>

        <SpotlightCard className="plan">
          <span className="chip mono">Priority</span>
          <h3>Team / Priority Beta Support</h3>
          <div className="price">Let's talk<small></small></div>
          <p className="muted">For teams running the beta in earnest who want a direct line to the engineers.</p>
          <ul>
            <li>Priority answers on setup and upgrades</li>
            <li>Help with NAT tunnels and mTLS rollouts</li>
            <li>Early access to agent module releases</li>
            <li>Influence on the Beta roadmap</li>
          </ul>
          <Link className="btn btn--ghost" to="/contact">Contact us</Link>
        </SpotlightCard>

        <SpotlightCard className="plan">
          <span className="chip mono">Enterprise</span>
          <h3>Custom Modules</h3>
          <div className="price">Custom<small></small></div>
          <p className="muted">Bespoke wasmi guest modules, private builders and integrations built into the OpenOxide engine for your fleet.</p>
          <ul>
            <li>Custom WASM monitoring and ops modules</li>
            <li>Private builder and DNS provider crates</li>
            <li>Architecture reviews for multi-server setups</li>
            <li>Direct engineering channel</li>
          </ul>
          <Link className="btn btn--ghost" to="/contact">Talk to us</Link>
        </SpotlightCard>
      </section>

      <section className="container section" data-reveal>
        <p className="muted small center">The current release is single-node and Linux-only on the agent side. Paid tiers are in discovery — tell us what you need on Discord.</p>
      </section>

      <section className="container section">
        <DiscordCTA title="Questions about plans? Ask in Discord." body="The fastest way to a straight answer — and the best place to follow the Beta." />
      </section>
    </div>
  )
}
