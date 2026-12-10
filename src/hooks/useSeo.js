import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const ORIGIN = 'https://openoxide.in'
const PAGES = {
  '/': {
    title: 'OpenOxide — Self-Hosted PaaS for Any Stack, Engine Built in Rust · Beta v0.01',
    description: 'OpenOxide is a self-hosted PaaS control panel and Coolify / Dokploy alternative. Deploy any language or framework with Docker Compose, Swarm and typed builders, powered by a Rust (Axum + Tokio) engine and a static WASM agent. Beta v0.01.',
  },
  '/about': {
    title: 'About OpenOxide — The Team and the Rust Engine Behind the Self-Hosted PaaS',
    description: 'Why we built OpenOxide: a self-hosted PaaS with a typed Rust engine (Axum + Tokio), a static musl + wasmi agent, honest Beta v0.01 scope, and the team behind it.',
  },
  '/contact': {
    title: 'Contact OpenOxide — Beta Support, Feedback and Discord Community',
    description: 'Get help with OpenOxide Beta v0.01, send feedback, or join the Discord community. Tell us your stack and we will help you debug faster.',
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
    setMeta('meta[property="og:title"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:title'); return m }, page.title, 'content')
    setMeta('meta[property="og:description"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:description'); return m }, page.description, 'content')
    setMeta('meta[property="og:url"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:url'); return m }, canonical, 'content')
  }, [pathname])
}
