import { Link } from 'react-router-dom'
import { COMPETITORS } from '../compare.js'
import { BUY_ME_A_COFFEE_URL, DISCORD_URL, DOCS_URL, GITHUB_URL } from '../constants.js'
import BuyMeACoffeeButton from './BuyMeACoffeeButton.jsx'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="footer" data-snap>
      <div className="container footer__grid">
        <div>
          <div className="brand"><Logo /><span>OpenOxide</span></div>
          <p className="muted small" style={{ maxWidth: 320, marginTop: 12 }}>
            A self-hosted PaaS control panel built in Rust. Young, honest, and moving fast.
          </p>
          <BuyMeACoffeeButton className="footer__bmc" />
        </div>
        <div className="footer__col">
          <h4>Product</h4>
          <Link to="/">Overview</Link>
          <Link to="/features">Features</Link>
          <Link to="/security">Security</Link>
          <Link to="/roadmap">Roadmap</Link>
          <a href={DOCS_URL} target="_blank" rel="noreferrer">Docs ↗</a>
          {/* <Link to="/pricing">Pricing</Link> — hidden for now */}
          <Link to="/about">About</Link>
        </div>
        <div className="footer__col">
          <h4>Compare</h4>
          {COMPETITORS.map((c) => <Link key={c.slug} to={`/compare/${c.slug}`}>vs {c.name}</Link>)}
          <Link to="/compare">All comparisons</Link>
          <Link to="/alternatives">Heroku, Vercel & more</Link>
        </div>
        <div className="footer__col">
          <h4>Community</h4>
          <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="accent-discord">Discord ↗</a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href={BUY_ME_A_COFFEE_URL} target="_blank" rel="noreferrer">Buy Me a Coffee ↗</a>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
      <div className="container footer__bar mono small muted">
        <span>© {new Date().getFullYear()} OpenOxide</span>
        <span>engine built with Rust · Axum · Tokio · wasmi</span>
      </div>
    </footer>
  )
}
