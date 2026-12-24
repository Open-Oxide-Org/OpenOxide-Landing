// Single source of truth for per-route SEO. Used at runtime (useSeo) and at build time (vite.config.js prerender).
import { COMPARE_PAGES } from './compare.js'
import { CONTENT_SEO } from './content.js'

export const ORIGIN = 'https://www.openoxide.in'
export const VERSION = '0.1.20'
export const REPO_URL = 'https://github.com/Open-Oxide-Org/OpenOxide'

export const PAGES = {
  '/': {
    title: 'OpenOxide: Open-Source Self-Hosted PaaS Built in Rust',
    description: 'Open-source, self-hosted PaaS in Rust and a lightweight Coolify & Dokploy alternative. Deploy apps, Docker Compose & Swarm stacks and databases to your own servers.',
    keywords: 'self-hosted PaaS, open source PaaS, Coolify alternative, Dokploy alternative, CapRover alternative, Dokku alternative, Heroku alternative, Vercel alternative, self-hosted deployment platform, Docker Compose, Docker Swarm, Rust PaaS, OpenOxide',
  },
  '/about': {
    title: 'About OpenOxide: The Team Behind the Rust Self-Hosted PaaS',
    description: 'Why we built OpenOxide, an open-source self-hosted PaaS: a typed Rust engine (Axum + Tokio), a static WASM host agent and a lean control plane.',
    keywords: 'about OpenOxide, self-hosted PaaS, open source PaaS, Rust PaaS, Axum, Tokio, wasmi, Docker Compose, Docker Swarm',
  },
  '/contact': {
    title: 'Contact OpenOxide: Self-Hosted PaaS Support & Discord',
    description: 'Get help with the OpenOxide self-hosted PaaS, send feedback or join the Discord. Tell us your stack (Docker Compose, Swarm, apps, databases) and we will help.',
    keywords: 'OpenOxide contact, self-hosted PaaS support, OpenOxide Discord, Docker Compose, Docker Swarm',
  },
  ...CONTENT_SEO,
  ...COMPARE_PAGES,
}

export const canonicalFor = (path) => ORIGIN + path
