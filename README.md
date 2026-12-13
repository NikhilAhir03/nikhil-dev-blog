# nikhil-dev-blog

[![Site](https://github.com/NikhilAhir03/nikhil-dev-blog/actions/workflows/site.yml/badge.svg)](https://github.com/NikhilAhir03/nikhil-dev-blog/actions/workflows/site.yml)

My developer blog and portfolio: write-ups of the projects I build, the design decisions behind
them, and the bugs I hit. Built with [Astro](https://astro.build); it ships static HTML and CSS
with no client-side JavaScript.

**Live at:** https://nikhilahir03.github.io/nikhil-dev-blog/ (once GitHub Pages is enabled, see below)

## What's inside

- **Posts** in `src/content/blog/*.md`, with front matter checked by a schema (`src/content.config.ts`): title, description, dates, tags, an optional link to a project, and `draft`
- **Projects** in `src/data/projects.json`; each project card links to its repo and to the posts about it
- Post pages with reading time, tags, a table of contents, and previous/next links
- Tag pages, RSS (`/rss.xml`), sitemap, canonical URLs and Open Graph tags
- Light and dark themes that follow your system; code highlighted at build time

## Write a post

```bash
npm install
npm run dev          # http://localhost:4321/nikhil-dev-blog/
```

Add `src/content/blog/my-post.md`:

```md
---
title: 'My post'
description: 'One sentence for listings, RSS and link previews.'
pubDate: 2026-12-20
tags: [node, postgres]
project: staynest     # optional: an id from src/data/projects.json
draft: true           # visible in `npm run dev` only
---
```

## Checks (run in CI)

| Command | What it does |
|---|---|
| `npm test` | Unit tests for URL joining, reading time, sorting and tag counts |
| `npm run build` | `astro check` (TypeScript and front matter) then the static build |
| `npm run check:links` | Fails on any internal link, image, stylesheet or `#anchor` that doesn't exist; checks the RSS feed and the sitemap |

## Deploying

`.github/workflows/site.yml` builds every push and deploys `main` to GitHub Pages. Enable it once in
**Settings → Pages → Build and deployment → Source: GitHub Actions**, then re-run the workflow.

To host elsewhere (Netlify, Cloudflare Pages, a custom domain), build with
`SITE_URL=https://example.com BASE_PATH=/ npm run build` and serve `dist/`.

## License

Code: MIT. Post text: © Nikhil Ahir.
