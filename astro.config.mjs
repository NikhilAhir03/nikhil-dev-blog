// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Deployed to GitHub Pages as a project site: https://nikhilahir03.github.io/nikhil-dev-blog/
// Override with SITE_URL / BASE_PATH to host it somewhere else (e.g. a custom domain with BASE_PATH=/).
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://nikhilahir03.github.io',
  base: process.env.BASE_PATH ?? '/nikhil-dev-blog',
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
