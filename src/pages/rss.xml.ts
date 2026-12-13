import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';

export async function GET(context: { site?: URL }) {
  const posts = (await getCollection('posts'))
    .filter((p) => !p.data.unlisted)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site || 'https://rscheng0707.github.io',
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/posts/${post.data.slug || post.id}/`,
      categories: post.data.labels,
    })),
  });
}
