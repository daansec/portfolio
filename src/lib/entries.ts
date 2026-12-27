export interface EntryLike {
  id: string;
  collection: string;
  data: { title: string; publishedAt: Date; draft: boolean; tags: string[] };
}

/** Tira rascunhos (exceto em desenvolvimento) e ordena do mais novo para o mais antigo. */
export function selectVisible<T extends EntryLike>(
  entries: T[],
  showDrafts: boolean,
): T[] {
  return entries
    .filter((entry) => showDrafts || !entry.data.draft)
    .sort(
      (a, b) =>
        b.data.publishedAt.getTime() - a.data.publishedAt.getTime() ||
        a.data.title.localeCompare(b.data.title, 'pt-BR'),
    );
}

export function entryUrl(entry: Pick<EntryLike, 'id' | 'collection'>): string {
  return `/${entry.collection}/${entry.id}/`;
}

export function tagUrl(tag: string): string {
  return `/tags/${tag}/`;
}

/** Tags em ordem alfabética, cada uma com seus conteúdos. */
export function groupByTag<T extends EntryLike>(entries: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const entry of entries) {
    for (const tag of new Set(entry.data.tags)) {
      groups.set(tag, [...(groups.get(tag) ?? []), entry]);
    }
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

/** Minutos de leitura, a 200 palavras por minuto. */
export function readingMinutes(markdown = ''): number {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
