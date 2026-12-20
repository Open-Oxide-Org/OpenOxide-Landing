// Single source of truth for the on-page FAQ. Keep in sync with the FAQPage JSON-LD in index.html.
export const FAQ = [
  {
    "q": "What is OpenOxide as a self-hosted infrastructure and deployment platform?",
    "a": "OpenOxide is a self-hosted infrastructure and deployment platform, also described as a self-hosted PaaS. You install the control panel once, connect your own Linux servers, and deploy applications, Docker Compose and Swarm stacks and managed databases from a web UI or API. The engine is built in Rust (Axum + Tokio). OpenOxide is currently in Beta v-0.1.20."
  },
  {
    "q": "What languages and frameworks can I deploy?",
    "a": "Any. You can deploy Node.js, Python, Go, PHP, Java, Ruby, Rust, static sites and any Docker image. Builds run through Dockerfile, Nixpacks, Railpack, Static, or Heroku and Paketo buildpacks, from GitHub, GitLab, Gitea, Bitbucket, custom Git or a Docker registry. Rust is only the language of the OpenOxide engine, not a requirement for your apps."
  },
  {
    "q": "How does OpenOxide compare to Coolify and Dokploy?",
    "a": "OpenOxide does the same job as Coolify and Dokploy: a self-hosted deployment platform for your own servers. The difference is the engine: a Laravel-Rust control plane on Axum and Tokio with SQLite, a static musl host agent that runs WebAssembly modules, and typed builders instead of shell strings. Coolify is built on Laravel and Dokploy on Next.js with Postgres. The OpenOxide control plane idles at about 80 MB of RAM (measured on Beta v-0.1.20). In one independent test published on DEV Community, Coolify 4.4.6 idled at about 460–520 MiB and Dokploy 0.30.8 at about 831 MiB; both projects list 2 GB as their minimum server RAM. OpenOxide Beta v-0.1.20 is young: single-node panel, Linux-only agent and Docker Engine required."
  },
  {
    "q": "How does OpenOxide connect to remote servers?",
    "a": "The panel acts as its own certificate authority and issues a per-server mTLS certificate. It talks to the openoxide-host agent over gRPC, either directly or through a NAT-friendly dial-out tunnel where the agent connects out to the panel (port 7443 in development), so no inbound port is needed on the server. SSH via russh is the fallback for setup and recovery."
  },
  {
    "q": "Is OpenOxide free?",
    "a": "Yes. The self-hosted Beta v-0.1.20 is free ($0) to run on your own servers. Priority support and custom modules are being explored; join the Discord community to follow along."
  }
]
