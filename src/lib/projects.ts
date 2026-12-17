import { getCollection } from 'astro:content';

/** Published projects in display order. */
export async function publishedProjects() {
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  return projects.sort((a, b) => a.data.order - b.data.order);
}

/**
 * Projects with a section of their own on the home and projects pages, so the
 * list underneath does not repeat them.
 */
export const FLAGSHIPS = ['factory-digital-twin', 'free-roam-vr-arena', 'property-explorer'];

/** "LBE VR — Free-Roam Multiplayer Arena" reads as "LBE VR" in a list. */
export const shortTitle = (title: string) => title.split(' — ')[0];
