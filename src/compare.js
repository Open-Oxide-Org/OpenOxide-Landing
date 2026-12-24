// Comparison pages (/compare and /compare/:slug). Plain data so vite.config.js can prerender meta, FAQ schema and the sitemap.
// Facts about other projects come from their own docs, READMEs and LICENSE files (checked December 2026).
// A row whose value is missing for a product is left off its page instead of guessed. Re-check when editing.
import { METRIC } from './components/benchmarkData.js'

const [oxRam, coolifyRam, dokployRam] = METRIC.values

export const GROUPS = [
  { name: 'Platform', rows: [['engine', 'Engine / stack'], ['license', 'License'], ['panelDb', 'Panel database'], ['interface', 'Interfaces'], ['hosted', 'Hosted option']] },
  { name: 'Resources', rows: [['idleRam', 'Idle RAM (panel)'], ['minRam', 'Minimum server'], ['install', 'Install modes']] },
  { name: 'Servers & scaling', rows: [['connection', 'Server connection'], ['nat', 'Servers behind NAT'], ['multiServer', 'Multi-server'], ['cluster', 'Clustering']] },
  { name: 'Build & deploy', rows: [['sources', 'Sources'], ['builders', 'Builders'], ['compose', 'Compose stacks'], ['previews', 'Preview deployments'], ['rollbacks', 'Rollbacks']] },
  { name: 'Data', rows: [['databases', 'Managed databases'], ['backups', 'Backups']] },
  { name: 'Networking', rows: [['proxy', 'Reverse proxy'], ['tls', 'TLS certificates'], ['dns', 'DNS providers']] },
  { name: 'Security & teams', rows: [['secrets', 'External secret stores'], ['auth', 'Sign-in security'], ['teams', 'Teams & roles'], ['audit', 'Audit log'], ['updates', 'Updates']] },
  { name: 'Operations', rows: [['monitoring', 'Monitoring'], ['notifications', 'Notifications'], ['templates', 'One-click templates']] },
]

export const OX = {
  engine: 'Rust (Axum + Tokio), React 19 UI',
  license: 'Apache-2.0, whole codebase',
  panelDb: 'SQLite (WAL), no extra services',
  interface: 'Web panel, REST API, CLI',
  hosted: 'No, self-hosted only (a hosted SaaS is not planned)',
  idleRam: `About ${oxRam} MB (measured by the OpenOxide team)`,
  minRam: '1 GB RAM, Linux with Docker Engine and systemd',
  install: 'One command: Docker Swarm (default), Docker Compose or binary + systemd',
  connection: 'mTLS gRPC agent (openoxide-host), SSH as fallback',
  nat: 'Yes: the agent dials out to the panel, no inbound management port',
  multiServer: 'Many servers from one panel',
  cluster: 'Docker Swarm, managed from the panel',
  sources: 'GitHub, GitLab, Gitea, Bitbucket, custom Git, Docker image, archive upload',
  builders: 'Dockerfile, Nixpacks, Railpack, Heroku, Paketo, Static',
  compose: 'Docker Compose and Swarm stacks',
  previews: 'Not documented yet',
  rollbacks: 'Yes',
  databases: 'PostgreSQL (pgvector), MySQL, MariaDB, MongoDB, Redis, libSQL',
  backups: 'S3-compatible destinations, on schedules',
  proxy: 'Traefik, config editable per server',
  tls: 'Issued and renewed in the panel',
  dns: '7: Cloudflare, Route 53, OVH, Porkbun, Hostinger, Infomaniak, Spaceship',
  secrets: '8 vault providers, incl. HashiCorp Vault and OpenBao',
  auth: '2FA and SSO not documented yet',
  teams: 'Workspaces; roles not documented yet',
  audit: 'Yes, with configurable retention',
  updates: 'Ed25519-signed, health-checked, automatic rollback',
  monitoring: 'Live server metrics, GeoIP access analytics, topology canvas',
  notifications: '12 channels, incl. Slack, Discord, Telegram, SMTP, ntfy, webhooks',
  templates: 'One-click service templates',
}

export const COMPETITORS = [
  {
    slug: 'coolify',
    name: 'Coolify',
    tagline: 'Rust-built, lighter Coolify alternative',
    summary: 'Coolify is the most popular open-source self-hosted PaaS, with 300+ one-click services and a mature team feature set. OpenOxide covers the same core job (apps, Compose stacks and databases on your own servers from a web panel) with a Rust engine that idles at a fraction of the memory and an agent that works behind NAT.',
    verdict: 'Choose Coolify for its huge service catalog, preview deployments, teams with SSO and a hosted option. Choose OpenOxide if you run small servers, need servers behind NAT, or want Swarm stacks, which Coolify has deprecated.',
    facts: {
      engine: 'PHP (Laravel)',
      license: 'Apache-2.0',
      panelDb: 'PostgreSQL and Redis',
      interface: 'Web panel, REST API, CLI',
      hosted: 'Yes, Coolify Cloud (runs on your servers)',
      idleRam: `About ${coolifyRam} MB in an independent test`,
      minRam: '2 GB RAM, 2 CPU cores, 30 GB disk',
      install: 'One-command installer or manual install',
      connection: 'SSH',
      nat: 'Servers must be reachable over SSH',
      multiServer: 'Yes, plus dedicated build servers',
      cluster: 'Docker Swarm is deprecated',
      sources: 'Public and private Git repos, Docker images, Dockerfile or Compose pasted in',
      builders: 'Nixpacks, Railpack (beta), Dockerfile, Docker Compose, Static',
      compose: 'Docker Compose',
      previews: 'Yes, for pull requests',
      rollbacks: 'Yes, to images still on the server',
      databases: 'PostgreSQL, MySQL, MariaDB, MongoDB, Redis, KeyDB, Dragonfly, ClickHouse',
      backups: 'S3-compatible, SFTP, FTPS and WebDAV',
      proxy: 'Traefik or Caddy',
      tls: "Let's Encrypt, incl. DNS challenge and wildcard",
      auth: '2FA, passkeys, OAuth and OIDC SSO',
      teams: 'Teams with Owner, Admin and Member roles',
      audit: 'Yes',
      updates: 'From the dashboard or terminal, optional auto-update',
      monitoring: 'Sentinel metrics, traffic analytics, log drains, image scanning',
      notifications: 'Email, Discord, Telegram, Slack, Mattermost, Pushover, webhooks',
      templates: '300+ one-click services',
    },
    pickThem: [
      'You want 300+ ready-made one-click services',
      'You need preview deployments for pull requests',
      'You need teams with roles, 2FA, passkeys or SSO today',
      'You want a hosted panel (Coolify Cloud) or to create cloud servers from the dashboard',
    ],
    pickUs: [
      'Your server is small: the panel idles at about 50 MB and needs 1 GB RAM, not 2 GB',
      'Your servers sit behind NAT or a firewall: the agent dials out, no SSH port to expose',
      'You run Docker Swarm stacks, which Coolify has deprecated',
      'You want DNS records managed for you across 7 providers, and secrets from 8 vaults',
    ],
    faq: [
      ['Is OpenOxide a Coolify alternative?', 'Yes. Like Coolify, OpenOxide is an open-source, self-hosted PaaS that deploys applications, Docker Compose stacks and managed databases to your own servers from a web panel. It also deploys Docker Swarm stacks.'],
      ['Does OpenOxide use less RAM than Coolify?', `Yes. The OpenOxide panel idles at about ${oxRam} MB (measured by the OpenOxide team), while an independent test measured Coolify at about ${coolifyRam} MB. OpenOxide needs a 1 GB server; Coolify documents 2 GB RAM and 2 CPU cores as its minimum.`],
      ['What does Coolify have that OpenOxide does not?', 'Coolify has a much larger one-click catalog (300+ services), preview deployments, team roles with 2FA, passkeys and SSO, cloud server provisioning and a hosted Coolify Cloud. OpenOxide is a younger beta and does not document these yet.'],
      ['Can I move from Coolify to OpenOxide?', 'Yes. Both deploy standard Docker images, Dockerfiles, Nixpacks and Railpack builds and Docker Compose files, so you can recreate each service in OpenOxide and point your domains at it.'],
    ],
  },
  {
    slug: 'dokploy',
    name: 'Dokploy',
    tagline: 'Open-source Dokploy alternative in Rust',
    summary: 'Dokploy is a popular, feature-rich TypeScript panel built around Docker Swarm and Traefik. OpenOxide shares its builders, databases and Swarm-first design, but runs on a Rust engine that idles at a small fraction of the memory, connects to servers through an mTLS agent, and keeps the whole codebase under Apache-2.0.',
    verdict: 'Choose Dokploy for preview deployments, zero-downtime deploys, enterprise SSO and its hosted cloud. Choose OpenOxide for a much lighter panel, NAT-friendly servers, signed updates and a license with no source-available parts.',
    facts: {
      engine: 'TypeScript (Next.js)',
      license: 'Apache-2.0, except /proprietary folders under a source-available license',
      panelDb: 'PostgreSQL and Redis',
      interface: 'Web panel, REST API, CLI, TypeScript SDK, MCP server',
      hosted: 'Yes, Dokploy Cloud',
      idleRam: `About ${dokployRam} MB in an independent test`,
      minRam: '2 GB RAM',
      install: 'One-command installer (sets up Docker Swarm and Traefik) or manual install',
      connection: 'SSH',
      nat: 'Via Cloudflare Tunnels or Tailscale guides; servers connect over SSH',
      multiServer: 'Remote servers, Swarm nodes and build servers',
      cluster: 'Docker Swarm',
      sources: 'GitHub, GitLab, Gitea, Bitbucket, Git, Docker registry',
      builders: 'Nixpacks, Railpack, Dockerfile, Heroku, Paketo, Static',
      compose: 'Docker Compose and Swarm',
      previews: 'Yes',
      rollbacks: 'Yes, plus zero-downtime deploys',
      databases: 'PostgreSQL, MySQL, MariaDB, MongoDB, Redis, libSQL',
      backups: 'S3 (AWS, R2, B2, GCS), database and volume backups',
      proxy: 'Traefik',
      dns: '5: Cloudflare, Route 53, Porkbun, Infomaniak, OVHcloud',
      secrets: 'HashiCorp Vault, OpenBao, Infisical, AWS, Azure, Doppler and more',
      auth: '2FA and passkeys; SSO and SCIM in Enterprise',
      teams: 'Organizations with permissions; custom roles in Enterprise',
      audit: 'Enterprise',
      monitoring: 'Built-in monitoring, Docker dashboard, log shipping via Vector',
      notifications: '12 channels, incl. Slack, Discord, Teams, Telegram, Email, ntfy',
    },
    pickThem: [
      'You need preview deployments and zero-downtime deploys today',
      'You need enterprise SSO, SCIM or custom roles',
      'You want a hosted panel (Dokploy Cloud), a TypeScript SDK or an MCP server',
      'You want an established project with a large user base',
    ],
    pickUs: [
      `You want about 1/${Math.round(dokployRam / oxRam)} of the idle RAM and a 1 GB minimum server`,
      'Your servers sit behind NAT: the agent dials out over mTLS, no tunnel setup needed',
      'You want the whole codebase under Apache-2.0, with no source-available parts',
      'You want 7 DNS providers built in and Ed25519-signed self-updates',
    ],
    faq: [
      ['Is OpenOxide a Dokploy alternative?', 'Yes. OpenOxide and Dokploy both deploy applications, Docker Compose and Swarm stacks and managed databases to your own servers behind Traefik, with the same six builders. OpenOxide runs on a Rust engine instead of Next.js.'],
      ['Does OpenOxide use less RAM than Dokploy?', `Yes. The OpenOxide panel idles at about ${oxRam} MB (measured by the OpenOxide team), while an independent test measured Dokploy at about ${dokployRam} MB. OpenOxide needs a 1 GB server; Dokploy documents 2 GB.`],
      ['Is Dokploy fully open source?', 'Most of Dokploy is Apache-2.0, but code in its /proprietary folders is under a source-available license, and enterprise features such as SSO and audit logs need a license key. OpenOxide is Apache-2.0 throughout.'],
      ['What does Dokploy have that OpenOxide does not?', 'Dokploy has preview deployments, zero-downtime deploys, enterprise SSO and SCIM, a TypeScript SDK, an MCP server and a hosted Dokploy Cloud. OpenOxide is a younger beta and does not document these yet.'],
    ],
  },
  {
    slug: 'caprover',
    name: 'CapRover',
    tagline: 'Modern CapRover alternative with a Rust engine',
    summary: "CapRover is a long-running, easy self-hosted PaaS built on Docker Swarm, Nginx and Let's Encrypt, with one-click apps and a CLI. OpenOxide is a newer take: a Rust engine, Traefik routing, Compose and Swarm stacks, six modern builders and a panel with DNS, secrets and S3 backups built in.",
    verdict: 'Choose CapRover for a long-proven, simple Swarm setup with one-click apps. Choose OpenOxide for Compose stacks, Nixpacks and Railpack builds, DNS and vault integrations, and servers behind NAT.',
    facts: {
      engine: 'TypeScript (Node.js)',
      license: 'Apache-2.0',
      interface: 'Web panel, CLI',
      minRam: '1 GiB RAM, 5 GiB disk, wildcard DNS',
      connection: 'Docker Swarm nodes',
      multiServer: 'Yes, as Swarm cluster nodes',
      cluster: 'Docker Swarm',
      builders: 'captain-definition files, Dockerfile',
      databases: 'One-click apps for MariaDB, MySQL, MongoDB, Postgres and more',
      proxy: 'Nginx, fully customizable template',
      tls: "Let's Encrypt",
      monitoring: 'NetData',
      templates: 'One-click apps',
    },
    pickThem: [
      'You want a simple, long-proven Swarm cluster manager',
      'You already use captain-definition files and its one-click apps',
      'You want apps that keep running even if you remove the panel',
    ],
    pickUs: [
      'You want Docker Compose stacks next to Swarm, from Git or a registry',
      'You want Nixpacks, Railpack and buildpacks without writing a Dockerfile',
      'You want DNS records, vault secrets and S3 backups managed from the panel',
      'Your servers sit behind NAT: the agent dials out over mTLS',
    ],
    faq: [
      ['Is OpenOxide a CapRover alternative?', 'Yes. Both are open-source (Apache-2.0), self-hosted PaaS panels that run on Docker Swarm. OpenOxide adds Docker Compose stacks, six builders, built-in DNS and vault integrations, and an mTLS agent for servers behind NAT.'],
      ['Does OpenOxide use Nginx like CapRover?', 'No. OpenOxide routes traffic with Traefik and lets you edit its configuration per server. CapRover uses Nginx with a customizable template.'],
      ['Can I run OpenOxide on a 1 GB server like CapRover?', `Yes. OpenOxide needs 1 GB RAM, and its panel idles at about ${oxRam} MB, leaving most of the server for your apps.`],
    ],
  },
  {
    slug: 'dokku',
    name: 'Dokku',
    tagline: 'Dokku alternative with a web panel',
    summary: 'Dokku is the classic CLI-first "mini-Heroku": git push to deploy, with Heroku buildpacks, Cloud Native Buildpacks or a Dockerfile, and plugins for databases and TLS. OpenOxide keeps push-to-deploy but adds a full web panel, Compose and Swarm stacks, managed databases with S3 backups, and many servers in one place.',
    verdict: 'Choose Dokku if you live in the terminal and want the smallest, most stable single-server tool. Choose OpenOxide if you want a web panel and API, Compose and Swarm stacks, and several servers managed from one place.',
    facts: {
      engine: 'Go and shell',
      license: 'MIT',
      interface: 'CLI and git push (web UIs are third-party)',
      minRam: '1 GB RAM',
      install: 'Ubuntu and Debian packages or bootstrap script',
      connection: 'SSH and git push',
      multiServer: 'Docker on one host by default; k3s scheduler for clusters',
      sources: 'git push, Git repos, Docker images',
      builders: 'Dockerfile, Heroku buildpacks (herokuish), Cloud Native Buildpacks, Lambda',
      databases: 'Via official plugins: PostgreSQL, MySQL, MariaDB, MongoDB, Redis and more',
      proxy: 'Nginx by default; Caddy and others selectable',
      tls: "Let's Encrypt plugin",
    },
    pickThem: [
      'You live in the terminal and want the smallest possible tool',
      'You want a very mature, very stable Heroku-style setup on one server',
      'You like composing your platform from plugins',
    ],
    pickUs: [
      'You want a web panel and REST API, not only a CLI',
      'You deploy Docker Compose or Swarm stacks, not just single apps',
      'You want several servers managed from one place, even behind NAT',
      'You want backups, DNS, vault secrets and alerts built in instead of plugins',
    ],
    faq: [
      ['Is OpenOxide a Dokku alternative?', 'Yes. Both are open-source, self-hosted PaaS tools with push-to-deploy and Heroku buildpacks. OpenOxide adds a full web panel, REST API, Docker Compose and Swarm stacks, and manages many servers from one place.'],
      ['Does OpenOxide support Heroku buildpacks like Dokku?', 'Yes. OpenOxide has a Heroku buildpacks builder and a Paketo Cloud Native Buildpacks builder, alongside Dockerfile, Nixpacks, Railpack and Static.'],
      ['Is OpenOxide as lightweight as Dokku?', `OpenOxide is light for a web panel: it idles at about ${oxRam} MB and runs on a 1 GB server. Dokku has no panel at all, so it is the smaller tool if you only need a CLI.`],
    ],
  },
]

// Rows for one competitor page, grouped; rows without a verified fact are skipped.
export const rowsFor = (c) => GROUPS
  .map((g) => ({ name: g.name, rows: g.rows.filter(([k]) => c.facts[k]).map(([k, label]) => [label, OX[k], c.facts[k]]) }))
  .filter((g) => g.rows.length)

// Hub matrix: only rows verified for every product.
export const MATRIX = GROUPS.flatMap((g) => g.rows)
  .filter(([k]) => COMPETITORS.every((c) => c.facts[k]))
  .map(([k, label]) => [label, OX[k], ...COMPETITORS.map((c) => c.facts[k])])

export const COMPARE_FAQ = Object.fromEntries(COMPETITORS.map((c) => [`/compare/${c.slug}`, c.faq]))

export const COMPARE_PAGES = {
  '/compare': {
    title: 'Self-Hosted PaaS Compared: OpenOxide vs Coolify, Dokploy & More',
    description: 'An honest, detailed comparison of open-source self-hosted PaaS tools: OpenOxide, Coolify, Dokploy, CapRover and Dokku. Engine, license, RAM, builders, databases and security.',
    keywords: 'self-hosted PaaS comparison, best self-hosted PaaS, Coolify alternative, Dokploy alternative, CapRover alternative, Dokku alternative',
  },
  ...Object.fromEntries(COMPETITORS.map((c) => [`/compare/${c.slug}`, {
    title: `OpenOxide vs ${c.name}: ${c.tagline}`,
    description: `OpenOxide vs ${c.name} in detail: engine, license, RAM, server connection, builders, databases, backups, DNS, security, teams and when to pick each self-hosted PaaS.`,
    keywords: `OpenOxide vs ${c.name}, ${c.name} alternative, ${c.name} vs OpenOxide, self-hosted PaaS, open source PaaS`,
  }])),
}
