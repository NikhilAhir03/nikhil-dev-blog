---
title: 'Why this blog is built with Astro'
description: 'Static HTML, Markdown with type-checked front matter, RSS and a sitemap, deployed to GitHub Pages, and why I picked Astro over Gatsby.'
pubDate: 2026-12-13
tags: [astro, web]
---

This site is plain HTML and CSS, built from Markdown files by [Astro](https://astro.build). No
JavaScript ships to your browser.

## Why not Gatsby?

Gatsby was the default React blog stack for years. Today it's in maintenance mode, with few
releases, and it brings a GraphQL data layer and a large client bundle that a blog doesn't need.
Astro has the same "write Markdown, get a fast site" workflow and outputs static HTML by default.

## Content with a schema

Posts are Markdown files with front matter, validated by a schema in `src/content.config.ts`. A
typo in a date, a tag in the wrong format, or a link to a project that doesn't exist fails the
build instead of quietly producing a broken page. Projects live in a JSON file with their own schema,
and each post can point at one, which is how project cards link to their write-ups.

## What the build checks

The CI pipeline:

1. runs unit tests for the small helpers (URLs, reading time, sorting, tags);
2. runs `astro check` (TypeScript for `.astro` files) and builds the site;
3. scans every generated page and fails if any internal link, image or stylesheet points at a
   file that doesn't exist, and checks that the RSS feed and the sitemap were generated.

The site deploys to GitHub Pages from the same workflow.

## Small touches

Light and dark themes follow your system setting, code is highlighted at build time, there's an
RSS feed, and every page has a canonical URL and Open Graph tags for link previews.
