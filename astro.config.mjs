import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL || 'https://rscheng0707.github.io',
  base: process.env.BASE_PATH || '/',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/the-unlisted-') && !page.includes('/unlisted-episode-'),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
    },
  },
});
