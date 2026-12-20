import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const ORIGIN = 'https://openoxide.in'
const PAGES = {
  '/': {
    title: 'OpenOxide: Self-Hosted PaaS & Deployment Platform',
    description: 'Self-hosted infrastructure and deployment platform: a Rust-powered self-hosted PaaS for apps, Docker Compose & Swarm stacks, and managed databases.',
    keywords: 'self-hosted infrastructure and deployment platform, self-hosted PaaS, self-hosted deployment platform, Docker Compose, Docker Swarm, Rust PaaS, Axum, WASM agent',
  },
  '/about': {
    title: 'About OpenOxide — Rust Engine, Team & Scope of the Self-Hosted PaaS',
    description: 'Why we built OpenOxide, a self-hosted infrastructure and deployment platform: a typed Rust engine (Axum + Tokio), a static WASM agent and a lean control plane.',
    keywords: 'about OpenOxide, self-hosted PaaS, self-hosted deployment platform, Rust PaaS, Axum, Tokio, wasmi, Docker Compose & Swarm',
  },
  '/contact': {
    title: 'Contact OpenOxide — Self-Hosted PaaS Support & Discord Community',
    description: 'Get help with the OpenOxide self-hosted PaaS, send feedback, or join the Discord. Tell us your stack (Docker Compose, Swarm, apps, databases) and we will help.',
    keywords: 'OpenOxide contact, self-hosted PaaS support, Docker Compose, Swarm, Discord community',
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
