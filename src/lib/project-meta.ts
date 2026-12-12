/**
 * Project taxonomy — the single source of truth for the content schema,
 * the /projects category filter and scripts/new-project.mjs (keep that list in sync).
 */
export const PROJECT_CATEGORIES = ['DevSecOps', 'Cloud & IaC', 'Kubernetes & GitOps', 'Observability'] as const;
export const PROJECT_STATUSES = ['completed', 'in-progress', 'planned'] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

/** URL-safe identifier for a category, e.g. "Cloud & IaC" → "cloud-iac". */
export const categorySlug = (category: string): string =>
  category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
