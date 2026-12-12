import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Maximum number of featured projects shown on the home page. */
export const FEATURED_LIMIT = 4;

/** Sort by `order` (ascending), then newest `publishDate`, then title. */
export const compareProjects = (a: Project, b: Project): number =>
  a.data.order - b.data.order ||
  b.data.publishDate.getTime() - a.data.publishDate.getTime() ||
  a.data.title.localeCompare(b.data.title);

export async function getAllProjects(): Promise<Project[]> {
  return (await getCollection('projects')).sort(compareProjects);
}

export async function getFeaturedProjects(limit = FEATURED_LIMIT): Promise<Project[]> {
  return (await getAllProjects()).filter((p) => p.data.featured).slice(0, limit);
}
