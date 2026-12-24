// Single source of truth for the on-page FAQ. Keep in sync with the FAQPage JSON-LD in index.html.
export const FAQ = [
  {
    "q": "What is OpenOxide as a self-hosted infrastructure and deployment platform?",
    "a": "OpenOxide is a self-hosted infrastructure and deployment platform, also described as a self-hosted PaaS. You install the control panel once, connect your own Linux servers, and deploy applications, Docker Compose and Swarm stacks and managed databases from a web UI or API. The engine is built in Rust (Axum + Tokio). OpenOxide is currently in beta."
  },
  {
    "q": "What languages and frameworks can I deploy?",
    "a": "Any. You can deploy Node.js, Python, Go, PHP, Java, Ruby, Rust, static sites and any Docker image. Builds run through Dockerfile, Nixpacks, Railpack, Static, or Heroku and Paketo buildpacks, from GitHub, GitLab, Gitea, Bitbucket, custom Git or a Docker registry. Rust is only the language of the OpenOxide engine, not a requirement for your apps."
  },
  {
    "q": "How does OpenOxide connect to remote servers?",
    "a": "The panel acts as its own certificate authority and issues a per-server mTLS certificate. It talks to the openoxide-host agent over gRPC, either directly or through a NAT-friendly dial-out tunnel where the agent connects out to the panel (port 7443 in development), so no inbound port is needed on the server. SSH via russh is the fallback for setup and recovery."
  },
  {
    "q": "How is OpenOxide different from Coolify, Dokploy, CapRover and Dokku?",
    "a": "All of them let you self-host your own PaaS. Coolify (PHP/Laravel) and Dokploy (Next.js) are full web panels that list 2 GB as their minimum server RAM. CapRover is built around Docker Swarm, and Dokku is CLI-first and buildpack-based. OpenOxide gives you a full web panel like Coolify and Dokploy, but its engine is written in Rust and stays lean at idle. Servers connect through a mTLS gRPC agent that can dial out from behind NAT, with SSH as a fallback."
  },
  {
    "q": "What are the system requirements for OpenOxide?",
    "a": "A Linux server with at least 1 GB RAM, Docker Engine and systemd, plus root or sudo for setup. The host agent runs on x86_64 and aarch64. The installer sets up Docker Swarm by default, and can also install with plain Docker Compose or as a binary with systemd. The control panel idles at about 50 MB RAM."
  },
  {
    "q": "Is OpenOxide open source?",
    "a": "Yes. OpenOxide is open source under the Apache License 2.0, and the code is on GitHub at github.com/Open-Oxide-Org/OpenOxide."
  },
  {
    "q": "Is OpenOxide free?",
    "a": "Yes. The self-hosted beta is free ($0) to run on your own servers. Priority support and custom modules are being explored; join the Discord community to follow along."
  }
]
