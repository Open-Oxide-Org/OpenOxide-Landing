import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { PAGES, canonicalFor } from '../seo.js'

function setMeta(selector, tag, attrs) {
  let el = document.head.querySelector(selector)
  if (!el) { el = document.createElement(tag); document.head.appendChild(el) }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
}

const meta = (key, value, attr = 'name') => setMeta(`meta[${attr}="${key}"]`, 'meta', { [attr]: key, content: value })

// Keeps title, description, canonical, OG/Twitter and robots in sync with the active route.
export default function useSeo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const key = pathname.replace(/\/+$/, '') || '/'
    const known = key in PAGES
    const page = PAGES[key] || PAGES['/']
    const canonical = canonicalFor(known ? key : '/')
    document.title = known ? page.title : 'Page Not Found | OpenOxide'
    meta('description', page.description)
    meta('keywords', page.keywords)
    // Unknown routes show the 404 page; noindex in case one is reached by client-side navigation.
    meta('robots', known ? 'index, follow' : 'noindex, follow')
    setMeta('link[rel="canonical"]', 'link', { rel: 'canonical', href: canonical })
    meta('og:title', page.title, 'property')
    meta('og:description', page.description, 'property')
    meta('og:url', canonical, 'property')
    meta('twitter:title', page.title)
    meta('twitter:description', page.description)
  }, [pathname])
}
