import { type CollectionKey, getCollection } from 'astro:content';
import { sections } from '@/config/navigation';
import { groupByTag, selectVisible } from '@/lib/entries';

export async function getEntries<C extends CollectionKey>(collection: C) {
  return selectVisible(await getCollection(collection), import.meta.env.DEV);
}

export async function getAllEntries() {
  const groups = await Promise.all(sections.map(({ name }) => getEntries(name)));
  return selectVisible(groups.flat(), import.meta.env.DEV);
}

export async function getTagGroups() {
  return groupByTag(await getAllEntries());
}

/** Seções que já têm conteúdo publicado. */
export async function getActiveSections() {
  const active = new Set((await getAllEntries()).map(({ collection }) => collection));
  return sections.filter(({ name }) => active.has(name));
}

export async function getNavigation() {
  const names = (await getActiveSections()).map(({ name }) => name);
  return ['about', ...names, 'contact'].map((label) => ({ label, href: `/${label}/` }));
}
