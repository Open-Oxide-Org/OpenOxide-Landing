import { useEffect, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { DISCORD_URL, DOCS_URL, GITHUB_URL } from '../constants.js'
import Logo from './Logo.jsx'

const links = [
  { to: '/', label: 'Overview' },
  { to: '/about', label: 'About' },
  // { to: '/pricing', label: 'Pricing' }, // hidden for now
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="container nav__inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <Logo />
          <span>OpenOxide</span>
          <span className="tag">Beta v-0.1.20</span>
        </Link>
        <nav className={`nav__links ${open ? 'is-open' : ''}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className="nav__link" onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          <a className="nav__link" href={DOCS_URL} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>Docs ↗</a>
          <a className="nav__link" href={GITHUB_URL} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>GitHub ↗</a>
          <a
            className="btn btn--discord btn--sm btn--icon nav__discord-mobile"
            href={DISCORD_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Join Discord"
            title="Join Discord"
            onClick={() => setOpen(false)}
          >
            <DiscordIcon />
          </a>
        </nav>
        <a
          className="btn btn--discord btn--sm btn--icon nav__discord"
          href={DISCORD_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Join Discord"
          title="Join Discord"
        >
          <DiscordIcon />
        </a>
        <button className="nav__burger" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span /><span />
        </button>
      </div>
    </header>
  )
}

export function DiscordIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.03ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  )
}
