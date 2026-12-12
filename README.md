<div align="center">

# Andre Gael Ekoumou Mvolo — DevOps Portfolio

**DevOps, Cloud & DevSecOps Engineer** · Cairo, Egypt · Available for remote roles & freelance contracts

[![CI · Security · Deploy](https://github.com/Dr-web237/andre-devops-portfolio/actions/workflows/ci-sec-deploy.yml/badge.svg)](https://github.com/Dr-web237/andre-devops-portfolio/actions/workflows/ci-sec-deploy.yml)
![Astro](https://img.shields.io/badge/Astro-SSG-0B0F19?logo=astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0B0F19?logo=tailwindcss&logoColor=38BDF8)
![Gitleaks](https://img.shields.io/badge/secrets-Gitleaks-0B0F19)
![Trivy](https://img.shields.io/badge/vulns-Trivy-0B0F19?logo=aqua&logoColor=white)
![Docker](https://img.shields.io/badge/container-non--root-0B0F19?logo=docker&logoColor=2496ED)

[**Live site**](https://andre-ekoumou.dev) · [**Case studies**](https://andre-ekoumou.dev/projects) · [**How it's built**](https://andre-ekoumou.dev/architecture) · [**WhatsApp**](https://wa.me/201150485198)

</div>

---

This repository is my professional portfolio **and** a production-grade DevSecOps project in its own right. The site is statically generated, every change passes secret and vulnerability scanning before it is built, and the same artifact can be shipped to a CDN or run as a hardened, non-root container.

## Highlights

| | |
| --- | --- |
| ⚡ **Performance** | Astro static site generation. Most pages ship **0 KB of JavaScript**; Mermaid is lazy-loaded only on diagram pages. |
| 🔐 **Security pipeline** | Gitleaks (full history) → Trivy (deps + Dockerfile, fails on `CRITICAL`) → type-check & build → image scan → deploy. |
| 🧱 **Supply chain** | All GitHub Actions pinned to commit SHAs, least-privilege `GITHUB_TOKEN`, Dependabot for npm / Actions / Docker. |
| 🛡️ **Browser hardening** | Strict CSP (`script-src 'self'`, no inline scripts), HSTS, `frame-ancestors 'none'`, self-hosted fonts. |
| 🐳 **Container** | Multi-stage build → `nginx-unprivileged`, UID 101, port 8080, read-only root FS, healthcheck. |
| 🧾 **Typed content** | Case studies are Markdown validated by a Zod schema at build time. Diagrams are Mermaid-as-code. |

## Architecture

```mermaid
flowchart LR
  dev([git push / PR]) --> s1["1 · Gitleaks<br/>secret scan"]
  s1 --> s2["2 · Trivy fs<br/>fail on CRITICAL"]
  s2 --> s3["3 · astro check<br/>+ astro build"]
  s2 --> c["Docker build<br/>+ Trivy image"]
  s3 --> g{"main?"}
  c --> g
  g -->|yes| d["4 · Deploy<br/>Cloudflare Pages"]
  g -->|PR| r([checks reported])
  d --> cdn((Global CDN))
```

A fuller write-up, including the threat model and design decisions, is published at **`/architecture`** on the live site.

### Tech stack

| Concern | Choice |
| --- | --- |
| Framework | [Astro](https://astro.build) (static output) + TypeScript (strictest) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) + `@tailwindcss/typography` |
| Content | Astro Content Collections (`glob` loader + Zod schema) |
| Diagrams | Mermaid.js (client-side, lazy, `securityLevel: strict`) |
| Fonts | Inter & JetBrains Mono, self-hosted via `@fontsource` |
| CI/CD | GitHub Actions |
| Security | Gitleaks, Trivy (vuln + misconfig + image), GitHub Code Scanning (SARIF) |
| Hosting | Cloudflare Pages (default) · Vercel · AWS S3 + CloudFront · Docker/Nginx |

## Project structure

```text
.
├── .github/
│   ├── workflows/ci-sec-deploy.yml   # Gitleaks → Trivy → build → container scan → deploy
│   └── dependabot.yml                # npm, GitHub Actions & Docker updates
├── docker/nginx.conf                 # hardened Nginx config (non-root, security headers)
├── public/
│   ├── _headers                      # CSP & security headers for Cloudflare Pages / Netlify
│   ├── favicon.svg
│   └── resume-andre-gael-ekoumou-mvolo.pdf   # ← add your resume here
├── src/
│   ├── components/                   # Hero, ProjectCard, StackGrid, Contact, Mermaid, Icon…
│   ├── config/site.ts                # ★ name, links, contact details & tech stack
│   ├── content/projects/*.md         # case studies (schema-validated)
│   ├── content.config.ts             # Zod schema for case studies
│   ├── lib/                          # project sorting helpers & category taxonomy
│   ├── layouts/BaseLayout.astro      # SEO, Open Graph, JSON-LD
│   ├── pages/                        # /, /projects, /projects/[slug], /architecture, 404
│   └── styles/global.css             # design tokens (Tailwind v4 @theme)
├── scripts/new-project.mjs          # `npm run new-project` case-study scaffolder
├── Dockerfile                        # multi-stage, non-root runtime
├── .gitleaks.toml / .trivyignore     # scanner configuration
├── vercel.json                       # headers if deploying to Vercel
└── astro.config.mjs
```

## Local development

**Requirements:** Node.js 22.23+ (24 LTS recommended, see `.nvmrc`) and npm.

```bash
npm ci            # install exact locked dependencies
npm run dev       # http://localhost:4321
npm run check     # TypeScript + content-schema diagnostics
npm run build     # astro check && astro build → ./dist
npm run preview   # serve ./dist locally
npm run new-project "Title"   # scaffold a new case study
```

### Personalising the site

1. **Identity & links** — edit [`src/config/site.ts`](src/config/site.ts): GitHub, LinkedIn, email, domain.
2. **Domain** — set `site` in [`astro.config.mjs`](astro.config.mjs) (canonical URLs & Open Graph).
3. **Resume** — drop your PDF at `public/resume-andre-gael-ekoumou-mvolo.pdf`.
4. **Case studies** — see [How to Add a New Project](#how-to-add-a-new-project) below.

## How to Add a New Project

Case studies are Markdown files in [`src/content/projects/`](src/content/projects/). The file name becomes the URL
(`my-project-title.md` → `/projects/my-project-title`), and the front-matter is validated by the Zod schema in
[`src/content.config.ts`](src/content.config.ts) — a missing or misspelled field fails the build with a clear error.

### Option 1 — one command (recommended)

```bash
npm run new-project "My Project Title"

# optional flags (note the extra -- so npm forwards them)
npm run new-project "Observability Stack with Prometheus" -- --category "Observability" --status in-progress --featured
```

This creates `src/content/projects/my-project-title.md` with valid front-matter, a Mermaid architecture-diagram
placeholder and the standard engineering sections (Problem → Architecture → Tech Stack → Security Controls →
Reliability → Outcomes). It builds immediately; replace the `TODO` placeholders, then run `npm run dev` to preview.

| Flag | Values | Default |
| --- | --- | --- |
| `--category` | `DevSecOps` · `Cloud & IaC` · `Kubernetes & GitOps` · `Observability` | `DevSecOps` |
| `--status` | `completed` · `in-progress` · `planned` | `planned` |
| `--featured` | show on the home page | off |
| `--force` | overwrite an existing file | off |

### Option 2 — manual Markdown

Create `src/content/projects/<slug>.md` by hand:

```markdown
---
title: My New Project
summary: One or two sentences shown at the top of the case study (20–220 chars).
problem: The problem in one sentence — shown on the project card (optional; falls back to summary).
category: DevSecOps        # DevSecOps | Cloud & IaC | Kubernetes & GitOps | Observability
status: in-progress        # completed | in-progress | planned
featured: true             # eligible for the home page
order: 4                   # lower sorts first; ties sort by newest publishDate
publishDate: 2027-01-15
updatedDate: 2027-02-01    # optional
tags: [Terraform, AWS]
securityBadges: [Checkov]  # optional
ciBadges: [OIDC]           # optional
repoUrl: https://github.com/Dr-web237/my-new-project
liveUrl: https://demo.example.com   # optional
---

## The Problem
## Architecture Diagram      ← a ```mermaid fenced block renders as a diagram
## Tech Stack
## Implementation & Security Controls
## Key Outcomes
```

### How projects are listed

| Page | Shows | Sorted by |
| --- | --- | --- |
| Home (`/`) | `featured: true` projects only (first 4) | `order` ↑, then `publishDate` ↓ |
| `/projects` | every project, with category filter buttons (`?category=cloud-iac` links are shareable) | `order` ↑, then `publishDate` ↓ |

To feature a different project on the home page, flip `featured` and adjust `order` — no code changes needed.

## Docker

The image is built in two stages; the runtime contains only Nginx and the static files.

```bash
docker build -t andre-portfolio .

docker run --rm -p 8080:8080 \
  --read-only --tmpfs /tmp \
  --cap-drop=ALL --security-opt no-new-privileges \
  andre-portfolio
# → http://localhost:8080   (health: /healthz)
```

| Property | Value |
| --- | --- |
| Base (runtime) | `nginxinc/nginx-unprivileged:1.31-alpine` |
| User | UID `101` (non-root) |
| Port | `8080` (no privileged ports) |
| Filesystem | Works with `--read-only`; temp paths in `/tmp` |
| Healthcheck | `GET /healthz` |
| Contents | `dist/` + `nginx.conf` only — no Node.js, no source, no npm cache |

Scan it locally with Trivy:

```bash
trivy image --severity HIGH,CRITICAL andre-portfolio
```

## Security pipeline

Workflow: [`.github/workflows/ci-sec-deploy.yml`](.github/workflows/ci-sec-deploy.yml) — runs on every push and pull request to `main`.

| # | Job | What it does | Fails when |
| --- | --- | --- | --- |
| 1 | **Secret scan** | Gitleaks over the full Git history | Any secret is detected |
| 2 | **Vulnerability scan** | Trivy `fs` (npm lockfile + Dockerfile misconfig); HIGH/CRITICAL report uploaded to Code Scanning | Any fixable `CRITICAL` finding |
| 3 | **Type-check & build** | `npm ci --ignore-scripts`, `astro check`, `astro build`, upload `dist/` | Type, schema or build error |
| – | **Container** | Buildx build, Trivy image scan, smoke test as non-root with read-only FS | `CRITICAL` image CVE or failed smoke test |
| 4 | **Deploy** | Promotes the exact `dist/` artifact to production | Runs only on `main`, after all gates, in the `production` environment |

**Hardening of the pipeline itself**

- Third-party actions pinned to **full commit SHAs** (tag in a trailing comment); Dependabot keeps them current.
- Workflow-level `permissions: contents: read`; jobs request `security-events: write` etc. only where needed.
- `persist-credentials: false` on checkout; `npm ci --ignore-scripts` blocks install-time code execution.
- Deploy credentials are scoped to a protected **`production` environment** (add required reviewers in repo settings).

### Deployment setup

The default target is **Cloudflare Pages**. In *Settings → Environments → production* add:

| Type | Name | Value |
| --- | --- | --- |
| Secret | `CLOUDFLARE_API_TOKEN` | API token with *Cloudflare Pages: Edit* |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | Your account ID |
| Variable | `CF_PAGES_PROJECT` | Pages project name |
| Secret *(org repos only)* | `GITLEAKS_LICENSE` | Free key from gitleaks.io |

Commented, ready-to-enable alternatives for **Vercel** and **AWS S3 + CloudFront (OIDC, no static keys)** are included in the deploy job.

## Contact

- **Email:** [andre.ekoumou@enspy-uy1.cm](mailto:andre.ekoumou@enspy-uy1.cm)
- **LinkedIn:** [linkedin.com/in/pipo-andre-gael-ekoumou-mvolo](https://www.linkedin.com/in/pipo-andre-gael-ekoumou-mvolo/)
- **GitHub:** [github.com/Dr-web237](https://github.com/Dr-web237)
- **WhatsApp:** [+20 115 048 5198](https://wa.me/201150485198)
