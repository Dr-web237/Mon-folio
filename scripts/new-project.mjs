#!/usr/bin/env node
/**
 * Scaffold a new case study in src/content/projects/.
 *
 *   npm run new-project "My Project Title"
 *   npm run new-project "My Project Title" -- --category "Cloud & IaC" --featured
 *
 * Options:
 *   --category <name>   DevSecOps | Cloud & IaC | Kubernetes & GitOps | Observability  (default: DevSecOps)
 *   --status <status>   completed | in-progress | planned                               (default: planned)
 *   --featured          show the project on the home page                               (default: false)
 *   --force             overwrite an existing file
 *
 * The generated front-matter is valid against src/content.config.ts, so the site
 * builds immediately; replace the TODO placeholders before publishing.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

// Keep in sync with src/lib/project-meta.ts
const CATEGORIES = ['DevSecOps', 'Cloud & IaC', 'Kubernetes & GitOps', 'Observability'];
const STATUSES = ['completed', 'in-progress', 'planned'];
const GITHUB_USER = 'Dr-web237';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const projectsDir = join(root, 'src', 'content', 'projects');

function fail(message) {
  console.error(`\n✖ ${message}\n\nUsage: npm run new-project "My Project Title" [-- --category "Cloud & IaC" --status in-progress --featured]\n`);
  process.exit(1);
}

let parsed;
try {
  parsed = parseArgs({
    allowPositionals: true,
    options: {
      category: { type: 'string', default: 'DevSecOps' },
      status: { type: 'string', default: 'planned' },
      featured: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
    },
  });
} catch (error) {
  fail(error.message);
}

const { values, positionals } = parsed;
const title = positionals.join(' ').trim();

if (!title) fail('A project title is required.');
if (title.length < 5 || title.length > 90) fail(`Title must be 5–90 characters (got ${title.length}).`);
if (!CATEGORIES.includes(values.category)) fail(`Unknown category "${values.category}". Use one of: ${CATEGORIES.join(', ')}.`);
if (!STATUSES.includes(values.status)) fail(`Unknown status "${values.status}". Use one of: ${STATUSES.join(', ')}.`);

const slug = title
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

if (!slug) fail('The title must contain at least one letter or digit.');

const file = join(projectsDir, `${slug}.md`);
if (existsSync(file) && !values.force) fail(`${relative(root, file)} already exists (use --force to overwrite).`);

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; // local date, not UTC
const yaml = (s) => JSON.stringify(s); // JSON strings are valid YAML scalars — safe for ":" "&" "#" etc.

const content = `---
title: ${yaml(title)}
summary: "TODO: One or two sentences describing what you built and the result it delivers."
problem: "TODO: The problem in one sentence — shown on the project card."
category: ${yaml(values.category)}
status: ${values.status.padEnd(12)}           # completed | in-progress | planned
featured: ${String(values.featured).padEnd(5)}             # true → eligible for the home page (top 4 by order)
order: 99                   # lower numbers sort first; ties sort by newest publishDate
publishDate: ${today}
tags: [TODO, Terraform, AWS]
securityBadges: []          # e.g. [Secret scanning, SAST, Image scan]
ciBadges: []                # e.g. [OIDC to AWS, SHA-pinned actions]
repoUrl: https://github.com/${GITHUB_USER}/${slug}
# liveUrl: https://example.com
---

## The Problem

TODO: Describe the context, the risk or pain, and who was affected.

**Goal:** TODO — one sentence describing the target state.

## Architecture Diagram

\`\`\`mermaid
flowchart LR
  dev([Developer]) -->|git push| ci["CI pipeline<br/>build · test · scan"]
  ci -->|artifact| reg[(Registry)]
  reg --> deploy["Deploy<br/>IaC / GitOps"]
  deploy --> prod(("Production"))
  prod -. metrics & logs .-> obs["Observability"]
\`\`\`

## Tech Stack

| Layer | Tooling | Why |
| --- | --- | --- |
| TODO | TODO | TODO |

## Implementation & Security Controls

- **TODO** — what was implemented and how it is enforced.
- **Least privilege** — TODO
- **Secrets management** — TODO

## Reliability & Operations

TODO: Monitoring, alerting, rollback strategy, disaster recovery.

## Key Outcomes

- TODO: measurable result (e.g. deployment time reduced from X to Y).
- TODO: security result (e.g. 0 critical CVEs reaching production).

## Lessons & Next Steps

TODO

**Repository:** [github.com/${GITHUB_USER}/${slug}](https://github.com/${GITHUB_USER}/${slug})
`;

mkdirSync(projectsDir, { recursive: true });
writeFileSync(file, content, 'utf8');

console.log(`\n✔ Created ${relative(root, file).replaceAll('\\', '/')}`);
console.log(`  URL:      /projects/${slug}`);
console.log(`  Category: ${values.category} · Status: ${values.status} · Featured: ${values.featured}`);
console.log('\nNext: fill in the TODOs, then run `npm run dev` to preview or `npm run build` to validate.\n');
