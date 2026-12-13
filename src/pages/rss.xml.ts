import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { publishedSorted, SITE, url } from '../lib/site';

export async function GET(context: APIContext) {
  const posts = publishedSorted(await getCollection('blog'));
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: new URL(url('/'), context.site),
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      categories: p.data.tags,
      link: url(`/blog/${p.id}/`),
    })),
    customData: '<language>en-in</language>',
  });
}
