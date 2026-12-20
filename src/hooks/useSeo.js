import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const ORIGIN = 'https://openoxide.in'
const PAGES = {
  '/': {
    title: 'OpenOxide: Self-Hosted PaaS & Deployment Platform — Coolify / Dokploy Alternative',
    description: 'Self-hosted infrastructure and deployment platform: a Rust-powered self-hosted PaaS and Coolify / Dokploy alternative for apps, Docker Compose & Swarm, and databases. Beta v-0.1.20.',
    keywords: 'self-hosted infrastructure and deployment platform, self-hosted PaaS, self-hosted deployment platform, Coolify alternative, Dokploy alternative, Docker Compose, Docker Swarm, Rust PaaS, Axum, WASM agent',
  },
  '/about': {
    title: 'About OpenOxide — Rust Engine, Team & Beta Scope of the Self-Hosted PaaS',
    description: 'Why we built OpenOxide, a self-hosted infrastructure and deployment platform and Coolify / Dokploy alternative: a typed Rust engine (Axum + Tokio), a static WASM agent and an honest Beta v-0.1.20 scope.',
    keywords: 'about OpenOxide, self-hosted PaaS, self-hosted deployment platform, Coolify / Dokploy alternative, Rust PaaS, Axum, Tokio, wasmi, Docker Compose & Swarm',
  },
  '/contact': {
    title: 'Contact OpenOxide — Self-Hosted PaaS Beta Support & Discord Community',
    description: 'Get help with the OpenOxide self-hosted PaaS Beta v-0.1.20, send feedback, or join the Discord. Tell us your stack (Docker Compose, Swarm, Coolify / Dokploy migration) and we will help.',
    keywords: 'OpenOxide contact, self-hosted PaaS support, Coolify alternative help, Dokploy alternative help, Docker Compose, Swarm, Discord community',
  },
}

function setMeta(selector, create, value, attr) {
  let el = document.head.querySelector(selector)
  if (!el) { el = create(); document.head.appendChild(el) }
  el.setAttribute(attr, value)
}

// Keeps document.title, meta description and canonical in sync with the active route.
export default function useSeo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const key = pathname.replace(/\/+$/, '') || '/'
    const page = PAGES[key] || PAGES['/']
    const canonical = ORIGIN + (PAGES[key] ? (key === '/' ? '/' : key) : '/')
    document.title = page.title
    setMeta('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), page.description, 'content')
    setMeta('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), canonical, 'href')
    setMeta('meta[name="keywords"]', () => Object.assign(document.createElement('meta'), { name: 'keywords' }), page.keywords, 'content')
    setMeta('meta[property="og:title"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:title'); return m }, page.title, 'content')
    setMeta('meta[property="og:description"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:description'); return m }, page.description, 'content')
    setMeta('meta[property="og:url"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:url'); return m }, canonical, 'content')
  }, [pathname])
}
