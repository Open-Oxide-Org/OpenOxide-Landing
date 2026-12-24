// Data-driven content pages (features, security, roadmap, alternatives). Plain data so vite.config.js can prerender
// meta + sitemap from it. Facts come from the OpenOxide docs (docs.openoxide.in) and repo (README, SECURITY.md, ROADMAP.md).
// Keep claims about other products generic and well known; re-check when editing.

const MOVE_STEPS = [
  ['Install the panel', 'Run the one-line installer on a Linux server with Docker Engine (1 GB RAM minimum). Docker Swarm is the default; plain Docker Compose and a binary + systemd install are also available.'],
  ['Connect your servers', 'Add a server with an SSH key and run Setup Server. The panel uploads the openoxide-host agent and talks to it over mTLS gRPC, or through a dial-out tunnel if the server is behind NAT.'],
  ['Create a project', 'Organise work as Workspace → Project → Environment → Service, with encrypted variables per environment.'],
  ['Connect your code', 'Pick GitHub, GitLab, Gitea, Bitbucket, a custom Git repo, a Docker image or an uploaded archive, then choose a builder: Dockerfile, Nixpacks, Railpack, Heroku, Paketo or Static.'],
  ['Add a domain', 'Point DNS at the server and let Traefik route it with TLS certificates. Signed Git webhooks redeploy on every push.'],
]

const ALTERNATIVES = [
  {
    slug: 'heroku',
    name: 'Heroku',
    title: ['A self-hosted', 'Heroku alternative.'],
    lead: 'Keep the git-push, buildpack workflow you know from Heroku, but run it on servers you own and pay only for the servers.',
    familiar: [
      ['Heroku buildpacks', 'OpenOxide ships a Heroku buildpacks builder, plus Paketo Cloud Native Buildpacks, so many Heroku apps build without a Dockerfile.'],
      ['Push to deploy', 'Signed GitHub, GitLab, Gitea and Bitbucket webhooks redeploy your app on every push.'],
      ['Managed add-ons', 'PostgreSQL (with pgvector), MySQL, MariaDB, MongoDB, Redis and libSQL as managed services, with S3-compatible backups.'],
      ['Config vars', 'Per-environment variables are encrypted at rest, and can reference HashiCorp Vault, OpenBao and other secret stores.'],
    ],
    different: [
      'You run the servers: OS updates, disks and capacity are yours to manage.',
      'There is no dyno autoscaling; you size servers yourself and can add Swarm nodes.',
      'OpenOxide is a pre-1.0 beta with a single-node panel.',
    ],
  },
  {
    slug: 'vercel',
    name: 'Vercel',
    title: ['A self-hosted', 'Vercel alternative.'],
    lead: 'Deploy frontends, full-stack apps and their databases from Git to your own servers, with no per-seat or bandwidth bills from a platform.',
    familiar: [
      ['Git-based deploys', 'Connect a GitHub, GitLab, Gitea or Bitbucket repo; every push redeploys through a signed webhook.'],
      ['Static and SSR apps', 'Use the Static builder for static sites, and Nixpacks, Railpack or a Dockerfile to run Next.js, Nuxt, SvelteKit or Remix as a Node server.'],
      ['Domains and TLS', 'Traefik routes your domains with TLS certificates, and 7 DNS providers including Cloudflare and Route 53 are built in.'],
      ['Backend next to the frontend', 'Run APIs, workers and managed databases in the same project, not on a separate platform.'],
    ],
    different: [
      'Apps run as long-lived containers on your servers, not as serverless or edge functions.',
      'There is no global edge network; put a CDN such as Cloudflare in front if you need one.',
      'You run the servers, and OpenOxide is a pre-1.0 beta.',
    ],
  },
  {
    slug: 'netlify',
    name: 'Netlify',
    title: ['A self-hosted', 'Netlify alternative.'],
    lead: 'Host static sites and the apps behind them on your own servers, deployed from Git, with domains and TLS handled for you.',
    familiar: [
      ['Static site builder', 'The Static builder serves your build output, and Nixpacks or Railpack detect common frameworks without config.'],
      ['Deploy on push', 'Signed Git webhooks from GitHub, GitLab, Gitea and Bitbucket redeploy on every push.'],
      ['Domains and TLS', 'Traefik routing with TLS certificates and 7 built-in DNS providers.'],
      ['Room to grow', 'Add a backend, workers, Docker Compose stacks or managed databases to the same project when the site outgrows static.'],
    ],
    different: [
      'There are no serverless functions or global edge network; backends run as containers.',
      'Form handling and identity add-ons are not included; run your own services for them.',
      'You run the servers, and OpenOxide is a pre-1.0 beta.',
    ],
  },
  {
    slug: 'railway',
    name: 'Railway',
    title: ['A self-hosted', 'Railway alternative.'],
    lead: 'Get a Railway-style developer experience on your own servers, using the same open-source builders Railway created.',
    familiar: [
      ['Nixpacks and Railpack', 'Both builders that Railway open-sourced are built into OpenOxide, so many apps build the same way with no Dockerfile.'],
      ['Projects and environments', 'Workspace → Project → Environment → Service, with encrypted variables per environment.'],
      ['Databases in one click', 'PostgreSQL, MySQL, MariaDB, MongoDB, Redis and libSQL, with S3-compatible backups.'],
      ['Live topology canvas', 'See your services on a live canvas, then right-click to open logs or a terminal.'],
    ],
    different: [
      'There is no usage-based billing; you pay your server provider directly.',
      'You handle server capacity yourself; scale out by adding Swarm nodes.',
      'OpenOxide is a pre-1.0 beta with a single-node panel.',
    ],
  },
  {
    slug: 'render',
    name: 'Render',
    title: ['A self-hosted', 'Render alternative.'],
    lead: 'Run web services, background workers, cron jobs and managed databases from one panel, on servers you control.',
    familiar: [
      ['Web services from Git', 'Deploy from any Git host or Docker image using Dockerfile, Nixpacks, Railpack or buildpacks.'],
      ['Managed databases', 'PostgreSQL 18 with pgvector, MySQL 8, MariaDB 11, MongoDB 8, Redis 8 and libSQL, with S3-compatible backups.'],
      ['Cron and workers', 'Scoped cron schedules and long-running workers sit next to your web services.'],
      ['Blueprint-style stacks', 'Describe multi-service apps as Docker Compose or Swarm stacks and deploy them as one unit.'],
    ],
    different: [
      'There is no managed autoscaling or multi-region; you size and place servers yourself.',
      'You run the servers: OS updates and disks are yours to manage.',
      'OpenOxide is a pre-1.0 beta with a single-node panel.',
    ],
  },
]

const altPage = (a) => ({
  path: `/alternatives/${a.slug}`,
  kicker: `${a.name} alternative`,
  title: a.title,
  lead: a.lead,
  seo: {
    title: `Self-Hosted ${a.name} Alternative: OpenOxide (Open Source)`,
    description: `OpenOxide is an open-source, self-hosted ${a.name} alternative. Deploy from Git to your own servers with managed databases, domains and TLS. See what carries over and what changes.`,
    keywords: `self-hosted ${a.name} alternative, ${a.name} alternative, open source ${a.name} alternative, self-hosted PaaS, OpenOxide`,
  },
  sections: [
    { h: `What feels familiar from ${a.name}`, items: a.familiar },
    { h: 'What is different', list: a.different },
    { h: `Move from ${a.name} in five steps`, steps: MOVE_STEPS },
  ],
})

export const ALT_LINKS = ALTERNATIVES.map((a) => ({ to: `/alternatives/${a.slug}`, name: a.name, lead: a.lead }))

export const CONTENT_PAGES = [
  {
    path: '/features',
    kicker: 'Features',
    title: ['Everything you need', 'to run your own cloud.'],
    lead: 'Deploy applications, Docker Compose and Swarm stacks and managed databases to your own Linux servers, from a web panel or the API.',
    seo: {
      title: 'OpenOxide Features: Builders, Databases, Domains & More',
      description: 'Every OpenOxide feature: 6 Git and image sources, 6 builders, Compose and Swarm stacks, 6 managed databases, Traefik with TLS, 7 DNS providers, S3 backups and 12 alert channels.',
      keywords: 'self-hosted PaaS features, Nixpacks, Railpack, Heroku buildpacks, Docker Compose deploy, Docker Swarm, managed PostgreSQL, S3 backups, Traefik, OpenOxide features',
    },
    sections: [
      {
        h: 'Deploy anything',
        items: [
          ['6 source types', 'GitHub, GitLab, Gitea, Bitbucket, custom Git over SSH or a Docker image from a public or private registry, plus .zip and .tar archive uploads up to 100 MB.'],
          ['6 builders', 'Dockerfile, Nixpacks, Railpack, Heroku buildpacks, Paketo buildpacks and Static. Build Node.js, Python, Go, PHP, Java, Ruby, Rust or static sites.'],
          ['Push to deploy', 'Signed webhooks for GitHub, GitLab, Gitea and Bitbucket, plus build logs and rollbacks.'],
        ],
      },
      {
        h: 'Stacks and data',
        items: [
          ['Compose and Swarm stacks', 'Deploy multi-service apps as Docker Compose or Docker Swarm stacks, and manage the Swarm cluster from the panel.'],
          ['6 managed databases', 'PostgreSQL 18 (with pgvector), MySQL 8, MariaDB 11, MongoDB 8, Redis 8 and libSQL, plus one-click templates.'],
          ['S3-compatible backups', 'Back up databases to any S3-compatible destination, on scoped cron schedules.'],
        ],
      },
      {
        h: 'Domains and edge',
        items: [
          ['Traefik routing', 'Traefik routes your domains, and you can edit its configuration in the panel when you need to.'],
          ['TLS certificates', 'Certificates for your domains are issued and renewed for you.'],
          ['7 DNS providers', 'Cloudflare, Route 53, OVH, Porkbun, Hostinger, Infomaniak and Spaceship.'],
        ],
      },
      {
        h: 'Operate with confidence',
        items: [
          ['Live topology canvas', 'See every service on a live canvas, then right-click to open it, view logs or open a terminal.'],
          ['Logs, terminals, analytics', 'Realtime logs, a browser terminal, GeoIP analytics and an audit log.'],
          ['12 notification channels', 'Send panel alerts to any of 12 built-in notification channels.'],
        ],
      },
      {
        h: 'Teams and secrets',
        items: [
          ['Workspaces and environments', 'Workspace → Project → Environment → Service, with tags and bulk actions.'],
          ['Encrypted variables', 'Per-environment variables are encrypted at rest.'],
          ['8 vault providers', 'Reference secrets from HashiCorp Vault, OpenBao and other providers with ${{vault.<provider>.<secret>}}.'],
        ],
      },
      {
        h: 'Automation and requirements',
        items: [
          ['REST API', 'A Bearer-token /api/v1 API for deployments and schedules, plus a CLI.'],
          ['Lean control plane', 'The panel idles at about 50 MB RAM, and the openoxide-host agent is a static 5.8 MB binary.'],
          ['Requirements', 'A Linux server with 1 GB RAM, Docker Engine and systemd. Install with Docker Swarm (default), Docker Compose or binary + systemd.'],
        ],
      },
    ],
  },
  {
    path: '/security',
    kicker: 'Security',
    title: ['Built to be trusted', 'with your servers.'],
    lead: 'OpenOxide manages servers, SSH keys, certificates and secrets, so its security model is designed in from the transport up.',
    seo: {
      title: 'OpenOxide Security: mTLS Agent, Signed Updates & Secrets',
      description: 'How OpenOxide secures your servers: a private mTLS certificate authority, gRPC agent with NAT dial-out, an exec allow-list, sandboxed WASM modules, Ed25519-signed updates and encrypted secrets.',
      keywords: 'OpenOxide security, self-hosted PaaS security, mTLS agent, gRPC, signed updates, Ed25519, secrets management, HashiCorp Vault, OpenBao',
    },
    sections: [
      {
        h: 'Server connections',
        items: [
          ['Private certificate authority', 'The panel is its own CA and issues a per-server mTLS certificate to each openoxide-host agent.'],
          ['No inbound port needed', 'Agents behind NAT dial out to the panel over a tunnel, so servers do not have to expose a management port.'],
          ['SSH as a fallback', 'SSH (russh) is used only for setup and recovery when the agent is not reachable.'],
        ],
      },
      {
        h: 'On the host',
        items: [
          ['Exec allow-list', 'The agent only runs programs on a fixed allow-list of 17 binaries.'],
          ['Sandboxed modules', 'Behaviour ships as sha256-verified WebAssembly (wasmi) modules with fuel and memory limits.'],
          ['Verified agent upgrades', 'Agent binaries are SHA-256 verified on upload, with automatic rollback to the previous version, and agent tokens can be rotated.'],
        ],
      },
      {
        h: 'Panel and data',
        items: [
          ['Signed self-updates', 'Updates are Ed25519-signed and applied out of process, and the signing key can be rotated.'],
          ['Encrypted secrets', 'Environment variables are encrypted at rest, and secrets can stay in HashiCorp Vault, OpenBao or another vault and be referenced instead.'],
          ['Typed operations', 'OS, Docker and Git operations are typed Rust builders, not ad-hoc shell strings. The browser shell is opt-in, and actions are recorded in an audit log.'],
        ],
      },
      {
        h: 'Reporting a vulnerability',
        list: [
          'Please do not open a public issue for a vulnerability.',
          'Report it privately through the Security tab of the OpenOxide GitHub repository (Report a vulnerability).',
          'Only the latest release receives security fixes, so keep your panel updated.',
        ],
      },
    ],
  },
  {
    path: '/roadmap',
    kicker: 'Roadmap',
    title: ['Where OpenOxide', 'is heading.'],
    lead: 'This is a direction, not a commitment: there are no dates, and priorities follow what users report. Shipped changes are listed in the changelog on GitHub.',
    seo: {
      title: 'OpenOxide Roadmap: What Is Next for the Self-Hosted PaaS',
      description: 'The OpenOxide roadmap: stability and hardening, security review, wider platform reach, a bigger API, better docs and community. Plus what is not planned.',
      keywords: 'OpenOxide roadmap, self-hosted PaaS roadmap, OpenOxide changelog, open source PaaS',
    },
    sections: [
      {
        h: 'Themes we are working on',
        items: [
          ['Stability and hardening', 'Fewer rough edges in Swarm provisioning, agent upgrades and rollbacks, timeouts for unreachable hosts, and installer reliability.'],
          ['Security', 'Continued review of the agent channel, secret handling and the update path.'],
          ['Platform reach', 'Release builds are single-architecture for the panel image today; wider architecture coverage is a goal.'],
          ['API and automation', 'Grow the /api/v1 surface beyond deployments and schedules.'],
          ['Docs and onboarding', 'More guides, screenshots and examples.'],
          ['Community', 'Labelled starter issues, clearer contribution paths and a public project board.'],
        ],
      },
      {
        h: 'Not planned',
        list: [
          'A hosted SaaS offering: OpenOxide stays self-hosted.',
          'CI/CD-driven release pipelines: releases stay local and signed.',
          'Broader panel database support is a possibility, not a plan; the panel is SQLite-only today.',
        ],
      },
    ],
  },
  {
    path: '/alternatives',
    kicker: 'Alternatives',
    title: ['Leave the platform bill.', 'Keep the workflow.'],
    lead: 'OpenOxide is an open-source, self-hosted alternative to managed platforms like Heroku, Vercel, Netlify, Railway and Render.',
    seo: {
      title: 'Self-Hosted Alternative to Heroku, Vercel, Netlify & Railway',
      description: 'OpenOxide is an open-source, self-hosted alternative to Heroku, Vercel, Netlify, Railway and Render. Git deploys, managed databases and TLS on servers you own.',
      keywords: 'self-hosted Heroku alternative, self-hosted Vercel alternative, Netlify alternative, Railway alternative, Render alternative, open source PaaS',
    },
    links: ALT_LINKS,
    sections: [],
  },
  ...ALTERNATIVES.map(altPage),
]

export const CONTENT_SEO = Object.fromEntries(CONTENT_PAGES.map((p) => [p.path, p.seo]))
