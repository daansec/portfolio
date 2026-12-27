import rss from '@astrojs/rss';
import { site } from '@/config/site';
import { getAllEntries } from '@/lib/content';
import { entryUrl } from '@/lib/entries';

export async function GET() {
  const entries = await getAllEntries();
  return rss({
    title: site.name,
    description: site.description,
    site: site.url,
    customData: `<language>${site.lang}</language>`,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: entry.data.publishedAt,
      link: entryUrl(entry),
      categories: entry.data.tags,
    })),
  });
}
