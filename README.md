# OpenOxide website

The marketing site for [OpenOxide](https://www.openoxide.in), the open-source self-hosted PaaS built in Rust. The product itself lives in [Open-Oxide-Org/OpenOxide](https://github.com/Open-Oxide-Org/OpenOxide); the docs are at [docs.openoxide.in](https://docs.openoxide.in).

Built with React 19, Vite 6, React Router 7, GSAP + Lenis for motion and Three.js for the benchmark chart. Hosted on Vercel.

## Run it

```sh
npm install
cp .env.example .env   # then fill in the values below
npm run dev            # http://localhost:5173
npm run build          # writes dist/
npm run preview        # serves dist/ the way Vercel will
```

| Variable | Needed for |
| --- | --- |
| `VITE_WEB3FORMS_KEY` | The contact form. Without it the form shows a "not configured" notice. |
| `VITE_DOCS_URL` | The Docs link. Defaults to `https://docs.openoxide.in`. |

## Where things are

```
src/
  pages/          Overview, About, Contact, Compare, ContentPage, NotFound
  components/     Navbar, Footer, sections, BenchmarkChart (Three.js, lazy-loaded)
  seo.js          Title, description and keywords for every route
  content.js      Data for /features, /security, /roadmap, /alternatives/*
  compare.js      Data for /compare and /compare/* (tables, verdicts, FAQs)
  faq.js          Home page FAQ
  constants.js    External links and the install command
public/           Static files: llms.txt, robots.txt, og.png, logo, screenshots
vite.config.js    Build plugin that prerenders SEO (see below)
vercel.json       Clean URLs, caching and security headers, redirects
```

## How SEO works

The site is a single-page app, but every route ships as its own HTML file so crawlers that skip JavaScript still see the right page. The `seo-prerender` plugin in `vite.config.js` does this at build time from `PAGES` in `src/seo.js`:

- writes `index.html`, `about.html`, `compare/coolify.html` and so on, each with its own title, description, canonical URL and Open Graph tags;
- adds JSON-LD: Organization, WebSite and SoftwareApplication on every page, BreadcrumbList below the home page, and FAQPage only on pages that show that FAQ (the home page and each `/compare/*` page);
- adds a `<noscript>` fallback with the page heading, description and links to every page;
- generates `sitemap.xml` from the same routes, plus a `404.html` (noindex) that Vercel serves with a real 404 status.

At runtime `src/hooks/useSeo.js` keeps the same tags in sync when users navigate client-side.

**Adding a page:**

- A page like Features or an alternative: add an entry to `CONTENT_PAGES` in `src/content.js`. The route, meta tags and sitemap entry follow automatically.
- A new comparison: add an entry to `COMPETITORS` in `src/compare.js`.
- Any other page: add a route in `src/App.jsx` and its meta tags to `PAGES` in `src/seo.js`.

Then run `npm run build` and check that the new file appears in `dist/` and in `dist/sitemap.xml`.

**Updating the version:** change `VERSION` in `src/seo.js` and the version label in `src/components/Navbar.jsx`.

## Rules that matter

- **The canonical domain is `https://www.openoxide.in`.** Vercel's domain settings already redirect `openoxide.in` to `www`. Do not add a host redirect in `vercel.json`: a www → apex rule loops and takes the site down (`ERR_TOO_MANY_REDIRECTS`).
- **Every route needs a prerendered file.** `vercel.json` has no catch-all rewrite, so a route that exists only in React Router returns 404 on a hard refresh. Add it to `PAGES` (directly or through `content.js` / `compare.js`).
- **Facts about other products must be verified.** `src/compare.js` takes its competitor facts from each project's own docs, README and LICENSE. If you can't verify a fact, leave the row out instead of guessing. Re-check them when you edit, and update the "checked in" month in `src/pages/Compare.jsx`.
- **No links to competitor sites.** Name them in text only.
- **Keep FAQ text and schema in sync.** The FAQ schema is generated from `faq.js` and `compare.js`, so edit the data, not the HTML.
- **Keep the RAM figures in one place.** They come from `src/components/benchmarkData.js` and are reused on the home page and the comparison pages. Update `public/llms.txt` by hand if they change.

## Analytics

[Vercel Web Analytics](https://vercel.com/docs/analytics) is mounted in `src/App.jsx` with `@vercel/analytics/react` (this is a Vite app, so not the `/next` import). It only collects data once Analytics is enabled for the project in the Vercel dashboard.

## Deploy

Pushing to `main` deploys to Vercel. After a deploy:

1. Open `https://www.openoxide.in` and `https://openoxide.in`. Both should land on the www site without a redirect loop.
2. Open a deep link such as `/compare/coolify` and a made-up path. The first should load; the second should show the 404 page.
3. Submit `https://www.openoxide.in/sitemap.xml` in Google Search Console and Bing Webmaster Tools when routes change.
