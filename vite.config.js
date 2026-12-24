import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { PAGES, ORIGIN, VERSION, REPO_URL, canonicalFor } from './src/seo.js'
import { FAQ } from './src/faq.js'
import { COMPARE_FAQ } from './src/compare.js'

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
    memoryRequirements: '1 GB RAM',
    featureList: 'Git and Docker image deploys, Dockerfile, Nixpacks, Railpack, Heroku and Paketo buildpacks, Docker Compose and Swarm stacks, managed PostgreSQL, MySQL, MariaDB, MongoDB, Redis and libSQL, S3 backups, Traefik with TLS, 7 DNS providers, mTLS gRPC agent',
    screenshot: `${ORIGIN}/workflow/06-running-metrics.png`,
    license: 'https://www.apache.org/licenses/LICENSE-2.0',
    codeRepository: REPO_URL,
    downloadUrl: `${REPO_URL}/releases`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  },
].map(ld).join('\n    ')

// FAQPage only on routes that show that FAQ on the page, per Google's structured-data rules.
const faqLd = (items) => ld({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})
const pageFaq = (path) => path === '/' ? FAQ : COMPARE_FAQ[path]?.map(([q, a]) => ({ q, a }))

const crumbName = (path) => PAGES[path].title.split(':')[0]
const breadcrumbs = (path) => {
  const parts = path.split('/').filter(Boolean)
  const items = [['/', 'Home'], ...parts.map((_, i) => '/' + parts.slice(0, i + 1).join('/')).filter((p) => PAGES[p]).map((p) => [p, crumbName(p)])]
  return ld({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([p, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: canonicalFor(p) })),
  })
}

// Plain-HTML fallback for crawlers that do not run JS (they read <noscript>); browsers with JS never show it.
const noscript = (path, p = PAGES[path]) => {
  const links = Object.keys(PAGES).map((k) => `<li><a href="${k}">${esc(PAGES[k].title)}</a></li>`).join('')
  return `<noscript><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p><nav><ul>${links}</ul></nav></noscript>`
}

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(PAGES).map((p) => `  <url><loc>${canonicalFor(p)}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}
</urlset>
`

const NOT_FOUND = { title: 'Page Not Found | OpenOxide', description: 'This page does not exist. Go to the OpenOxide overview.', keywords: 'OpenOxide' }

const fill = (html, path, p = PAGES[path]) => {
  return html
    .replaceAll('__SEO_TITLE__', esc(p.title))
    .replaceAll('__SEO_DESC__', esc(p.description))
    .replaceAll('__SEO_KEYWORDS__', esc(p.keywords))
    .replaceAll('__SEO_URL__', canonicalFor(path))
    .replace('<!--SEO_FAQ-->', [pageFaq(path) && faqLd(pageFaq(path)), path !== '/' && breadcrumbs(path)].filter(Boolean).join('\n    '))
    .replace('<!--SEO_NOSCRIPT-->', noscript(path, p))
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
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() })
        // Served by Vercel with a real 404 status for any path that has no prerendered file.
        const notFound = fill(template, '/404', NOT_FOUND).replace('content="index, follow"', 'content="noindex, follow"')
        this.emitFile({ type: 'asset', fileName: '404.html', source: notFound })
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
