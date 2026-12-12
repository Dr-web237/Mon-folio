---
title: End-to-End DevSecOps Pipeline for a Containerized Web App
summary: A GitHub Actions pipeline that gates every change behind secret scanning, SAST, dependency and image scanning, and DAST — with automated quality gates that block insecure builds before they reach a registry.
problem: Security checks ran manually (if at all) after release, so leaked secrets, vulnerable dependencies and insecure images could reach production unnoticed.
status: in-progress
featured: true
order: 1
category: DevSecOps
tags: [GitHub Actions, Docker, Gitleaks, SonarQube, Trivy, OWASP ZAP, Node.js]
securityBadges: [Secret scanning, SAST, SCA, Image scan, DAST]
ciBadges: [Quality gates, SARIF reports, SHA-pinned actions]
repoUrl: https://github.com/Dr-web237/devsecops-pipeline
publishDate: 2026-12-01
---

<!--
  TEMPLATE NOTE — replace the placeholder sections below with your real implementation details,
  screenshots and numbers once the project is built. Keep claims measurable and verifiable.
-->

## The Problem

A small product team ships a containerized Node.js web application several times a week. Their CI pipeline only built and pushed the image — security was a **manual, after-the-fact review**. That left three concrete risks:

- **Credential leakage** — API keys committed to Git and visible in history.
- **Known-vulnerable code in production** — outdated npm packages and base images with published CVEs.
- **No runtime security signal** — common web misconfigurations (missing headers, unsafe cookies) were never tested.

**Goal:** make security a *non-negotiable stage of every pull request* without slowing developers down — fast feedback on the PR, hard failure only on findings that matter.

## Architecture Diagram

```mermaid
flowchart LR
  dev([Developer]) -->|pull request| repo[(GitHub repo)]
  repo --> s1

  subgraph PR["Pull-request pipeline · GitHub Actions"]
    direction LR
    s1["Gitleaks<br/>secret scan"] --> s2["Unit tests<br/>+ coverage"]
    s2 --> s3["SonarQube<br/>SAST + Quality Gate"]
    s3 --> s4["Trivy fs<br/>dependency scan"]
    s4 --> s5["Docker build<br/>multi-stage, non-root"]
    s5 --> s6["Trivy image<br/>scan"]
  end

  s6 -->|merge to main| reg[(Container registry<br/>GHCR)]
  reg --> stg["Staging deploy"]
  stg --> zap["OWASP ZAP<br/>baseline DAST"]
  zap -->|pass| prod(["Production"])
  zap -->|fail| block{{Release blocked}}
  s3 -. SARIF / report .-> cs[[GitHub Code Scanning]]
  s6 -. SARIF .-> cs
```

## Tech Stack

| Layer | Tool | Role in the pipeline |
| --- | --- | --- |
| CI orchestration | GitHub Actions | Workflow engine, reusable jobs, environments |
| Secret scanning | Gitleaks | Full-history scan, custom rules via `.gitleaks.toml` |
| SAST | SonarQube (Community / SonarCloud) | Code smells, bugs, security hotspots, Quality Gate |
| SCA | Trivy (`fs` mode) | CVEs in `package-lock.json` |
| Container security | Docker + Trivy (`image` mode) | Base-image and OS-package CVEs |
| DAST | OWASP ZAP baseline | Passive scan of the running staging app |
| Registry | GitHub Container Registry | Immutable, digest-addressed images |

## Implementation & Security Controls

### 1. Shift-left secret detection
Gitleaks runs first with `fetch-depth: 0` so the **entire Git history** is scanned. A finding fails the job and annotates the PR. Allow-listed test fixtures live in a reviewed `.gitleaks.toml`.

### 2. SAST with an enforced Quality Gate
The SonarQube scanner uploads analysis and the job **waits for the Quality Gate result** (`sonar.qualitygate.wait=true`). The gate fails on:

- any new *Blocker* or *Critical* issue,
- new-code coverage below **80%**,
- any unreviewed *Security Hotspot*.

### 3. Dependency & image scanning
```yaml
- name: Trivy — dependency scan (blocking)
  uses: aquasecurity/trivy-action@<pinned-sha>
  with:
    scan-type: fs
    severity: CRITICAL,HIGH
    ignore-unfixed: true
    exit-code: '1'
```
The image scan repeats the check against the built image, catching OS-level CVEs that a lockfile scan cannot see.

### 4. Hardened container image
- Multi-stage build: compile in `node:<lts>-alpine`, run in a distroless / slim runtime.
- Runs as a **non-root UID**, `HEALTHCHECK` defined, no package manager in the final image.
- Images are referenced **by digest** in deployment manifests.

### 5. DAST against staging
After deploy to staging, the ZAP **baseline scan** runs passively against the live URL. Rules are tuned in `zap-rules.tsv` (`FAIL` for missing CSP/HSTS, `WARN` for informational findings).

### 6. Pipeline hardening
- Every third-party action pinned to a **full commit SHA**.
- `permissions: contents: read` at workflow level; `security-events: write` only where SARIF is uploaded.
- Cloud credentials via **OIDC federation** — no long-lived secrets in the repo.

## Key Outcomes

<!-- TODO: replace targets with measured results once implemented. -->

| Metric | Before | Target |
| --- | --- | --- |
| Security checks per PR | 0 (manual) | 6 automated gates |
| Mean feedback time on a PR | — | < 8 minutes |
| Critical CVEs reaching production | Unknown | 0 (blocked by gate) |
| Secrets in Git history | Unknown | 0 (scanned on every push) |

**Lessons learned:** strict gates only work when they are *signal, not noise* — tuning severity thresholds and `ignore-unfixed` was as important as adding the scanners.

**Repository:** [github.com/Dr-web237/devsecops-pipeline](https://github.com/Dr-web237/devsecops-pipeline)
