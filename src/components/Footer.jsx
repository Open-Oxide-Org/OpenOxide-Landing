import { Link } from 'react-router-dom'
import { DISCORD_URL, DOCS_URL, GITHUB_URL } from '../constants.js'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="footer" data-snap>
      <div className="container footer__grid">
        <div>
          <div className="brand"><Logo /><span>OpenOxide</span></div>
          <p className="muted small" style={{ maxWidth: 320, marginTop: 12 }}>
            A self-hosted PaaS control panel built in Rust. Beta v-0.1.20 — young, honest, and moving fast.
          </p>
        </div>
        <div className="footer__col">
          <h4>Product</h4>
          <Link to="/">Overview</Link>
          <a href={DOCS_URL} target="_blank" rel="noreferrer">Docs ↗</a>
          {/* <Link to="/pricing">Pricing</Link> — hidden for now */}
          <Link to="/about">About</Link>
        </div>
        <div className="footer__col">
          <h4>Community</h4>
          <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="accent-discord">Discord ↗</a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
      <div className="container footer__bar mono small muted">
        <span>© {new Date().getFullYear()} OpenOxide · Beta v-0.1.20</span>
        <span>engine built with Rust · Axum · Tokio · wasmi</span>
      </div>
    </footer>
  )
}
