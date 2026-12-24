// Comparison pages (/compare/:slug). Plain data so vite.config.js can prerender meta and the sitemap from it.
// Only verified, sourced facts about other projects. Re-check them when you update this file.
import { METRIC } from './components/benchmarkData.js'

const [oxRam, coolifyRam, dokployRam] = METRIC.values

export const OX = {
  engine: 'Rust (Axum + Tokio), React UI',
  license: 'Apache-2.0',
  ram: `about ${oxRam} MB idle (measured by the OpenOxide team)`,
  ui: 'Web panel + API',
  servers: 'mTLS gRPC agent; dials out from behind NAT; SSH fallback',
  builds: 'Dockerfile, Nixpacks, Railpack, Static, Heroku & Paketo buildpacks',
  stacks: 'Docker Compose and Docker Swarm stacks',
  proxy: 'Traefik with TLS certificates',
  maturity: 'Beta: single-node panel, Linux-only agent',
}

const ROW_LABELS = {
  engine: 'Engine / stack', license: 'License', ram: 'Idle RAM', ui: 'Interface', servers: 'Server connection',
  builds: 'Builds', stacks: 'Compose / Swarm', proxy: 'Reverse proxy', maturity: 'Maturity',
}

export const COMPETITORS = [
  {
    slug: 'coolify',
    name: 'Coolify',
    tagline: 'Rust-built, lighter Coolify alternative',
    summary: 'Coolify is the most popular open-source self-hosted PaaS, with a large catalog of one-click services. OpenOxide covers the same core job (apps, Compose stacks and databases on your own servers from a web panel) with a Rust engine that uses much less memory at idle.',
    facts: {
      engine: 'PHP (Laravel)',
      license: 'Apache-2.0',
      ram: `about ${coolifyRam} MB idle in an independent test; docs list 2 GB RAM, 2 cores and 30 GB disk as the minimum`,
      ui: 'Web panel + API',
      servers: 'SSH to each server',
      builds: 'Nixpacks, Dockerfile, Docker Compose, static',
      stacks: 'Docker Compose stacks',
      proxy: 'Traefik by default',
      maturity: 'Mature, large community',
    },
    pickThem: [
      'You want a large catalog of ready-made one-click services',
      'You need a mature project with years of community answers behind it',
    ],
    pickUs: [
      'Your server is small and you want the panel to leave RAM for your apps',
      'Your servers sit behind NAT and you would rather not open SSH to the panel',
      'You prefer a typed Rust engine over shell scripts for builds and deploys',
    ],
  },
  {
    slug: 'dokploy',
    name: 'Dokploy',
    tagline: 'Open-source Dokploy alternative in Rust',
    summary: 'Dokploy is a popular TypeScript panel built around Docker Swarm and Traefik. OpenOxide also deploys Compose and Swarm stacks behind Traefik, but runs on a Rust engine with a much smaller idle footprint, under Apache-2.0 with no proprietary folders.',
    facts: {
      engine: 'TypeScript (Next.js)',
      license: 'Apache-2.0, except /proprietary folders under a source-available license',
      ram: `about ${dokployRam} MB idle in an independent test; docs list 2 GB RAM as the minimum`,
      ui: 'Web panel + API',
      servers: 'SSH to each server',
      builds: 'Nixpacks, Dockerfile, Heroku & Paketo buildpacks, static',
      stacks: 'Docker Compose; installer sets up Docker Swarm',
      proxy: 'Traefik',
      maturity: 'Established, large community',
    },
    pickThem: [
      'You want a mature multi-node Swarm setup today',
      'You rely on features already battle-tested by a large user base',
    ],
    pickUs: [
      'You want less than a tenth of the idle RAM on the same server',
      'You want the whole codebase under Apache-2.0, with no source-available parts',
      'Your servers sit behind NAT and need an agent that dials out',
    ],
  },
  {
    slug: 'caprover',
    name: 'CapRover',
    tagline: 'Modern CapRover alternative with a Rust engine',
    summary: 'CapRover is a long-running self-hosted PaaS built on Docker Swarm and Nginx, with a big one-click app list. OpenOxide is a newer take: a Rust engine, Traefik routing, Compose and Swarm stacks, and a modern React panel.',
    facts: {
      engine: 'TypeScript (Node.js)',
      license: 'See the CapRover repository',
      ram: 'Not measured by us; docs list 1 GiB RAM and 5 GiB disk as the minimum',
      ui: 'Web panel + CLI',
      servers: 'Docker Swarm nodes',
      builds: 'captain-definition files, Dockerfile',
      stacks: 'Docker Swarm (set up on first start)',
      proxy: 'Nginx',
      maturity: 'Mature, long history',
    },
    pickThem: [
      'You want a long-proven Swarm cluster manager',
      'You already use captain-definition files and its one-click apps',
    ],
    pickUs: [
      'You want Docker Compose stacks next to Swarm, from Git or a registry',
      'You want Nixpacks, Railpack and buildpacks without writing a Dockerfile',
      'You want a modern panel with live logs, terminals and topology',
    ],
  },
  {
    slug: 'dokku',
    name: 'Dokku',
    tagline: 'Dokku alternative with a web panel',
    summary: 'Dokku is the classic CLI-first "mini Heroku": git push to deploy, with Heroku buildpacks or a Dockerfile. OpenOxide gives you the same push-to-deploy flow plus a full web panel, Compose and Swarm stacks, and managed databases with S3 backups.',
    facts: {
      engine: 'Go and shell',
      license: 'MIT',
      ram: 'Not measured by us; 1 GB RAM is the commonly documented minimum',
      ui: 'CLI (web UIs are third-party)',
      servers: 'Runs on the server it is installed on; managed over SSH',
      builds: 'Heroku buildpacks, Cloud Native Buildpacks, Dockerfile',
      stacks: 'App-focused; not a Compose stack manager',
      proxy: 'Nginx by default',
      maturity: 'Mature, very stable',
    },
    pickThem: [
      'You live in the terminal and want the smallest possible tool',
      'You want a very mature, single-server Heroku-style setup',
    ],
    pickUs: [
      'You want a web panel and API instead of only a CLI',
      'You deploy Docker Compose or Swarm stacks, not just single apps',
      'You want several servers managed from one place, even behind NAT',
    ],
  },
]

export const rowsFor = (c) => Object.keys(ROW_LABELS).map((k) => [ROW_LABELS[k], OX[k], c.facts[k]])

export const COMPARE_PAGES = {
  '/compare': {
    title: 'Self-Hosted PaaS Compared: OpenOxide vs Coolify, Dokploy & More',
    description: 'An honest comparison of open-source self-hosted PaaS tools: OpenOxide, Coolify, Dokploy, CapRover and Dokku. Engine, license, idle RAM, builds and Compose support.',
    keywords: 'self-hosted PaaS comparison, Coolify alternative, Dokploy alternative, CapRover alternative, Dokku alternative, best self-hosted PaaS',
  },
  ...Object.fromEntries(COMPETITORS.map((c) => [`/compare/${c.slug}`, {
    title: `OpenOxide vs ${c.name}: ${c.tagline}`,
    description: `OpenOxide vs ${c.name}, compared honestly: engine, license, idle RAM, builds, Compose and Swarm support, and when to pick each self-hosted PaaS.`,
    keywords: `OpenOxide vs ${c.name}, ${c.name} alternative, ${c.name} vs OpenOxide, self-hosted PaaS, open source PaaS`,
  }])),
}
