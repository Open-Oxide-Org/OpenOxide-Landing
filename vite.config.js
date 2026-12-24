import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { PAGES, ORIGIN, VERSION, REPO_URL, canonicalFor } from './src/seo.js'
import { FAQ } from './src/faq.js'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`

const JSONLD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'OpenOxide',
    url: ORIGIN,
    logo: `${ORIGIN}/logo.png`,
    sameAs: [REPO_URL, 'https://discord.gg/33h8jPuuS', 'https://www.linkedin.com/company/143131160/'],
  },
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'OpenOxide', url: `${ORIGIN}/` },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'OpenOxide',
    url: ORIGIN,
    description: PAGES['/'].description,
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'Self-hosted PaaS',
    operatingSystem: 'Linux',
    softwareVersion: VERSION,
    license: 'https://www.apache.org/licenses/LICENSE-2.0',
    codeRepository: REPO_URL,
    downloadUrl: `${REPO_URL}/releases`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  },
].map(ld).join('\n    ')

// FAQPage only on the route that shows the FAQ, per Google's structured-data rules.
const FAQ_LD = ld({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})

const fill = (html, path) => {
  const p = PAGES[path]
  return html
    .replaceAll('__SEO_TITLE__', esc(p.title))
    .replaceAll('__SEO_DESC__', esc(p.description))
    .replaceAll('__SEO_KEYWORDS__', esc(p.keywords))
    .replaceAll('__SEO_URL__', canonicalFor(path))
    .replace('<!--SEO_FAQ-->', path === '/' ? FAQ_LD : '')
}

// Writes one HTML file per route with its own <head>, so crawlers that skip JS (Bing, social previews) see the right meta.
function seoPrerender() {
  return {
    name: 'seo-prerender',
    transformIndexHtml(html, ctx) {
      html = html.replace('<!--SEO_JSONLD-->', `${JSONLD}\n    <!--SEO_FAQ-->`)
      return ctx.server ? fill(html, '/') : html
    },
    generateBundle: {
      order: 'post', // Vite's own HTML plugin emits index.html in generateBundle; run after it
      handler(_, bundle) {
        const template = bundle['index.html'].source
        for (const path of Object.keys(PAGES)) {
          const fileName = path === '/' ? 'index.html' : `${path.slice(1)}.html`
          if (fileName === 'index.html') bundle['index.html'].source = fill(template, path)
          else this.emitFile({ type: 'asset', fileName, source: fill(template, path) })
        }
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), seoPrerender()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: { output: { manualChunks: { three: ['three'], gsap: ['gsap', '@gsap/react'] } } },
  },
})
