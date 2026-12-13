---
title: 'Letting users write Markdown without letting them write scripts'
description: 'How Inkwell renders and sanitises Markdown on the server, and the test I had to fix because it was checking the wrong thing.'
pubDate: 2026-12-13
tags: [security, nestjs, mongodb, testing]
project: inkwell
---

Inkwell is a multi-author blog platform: write in Markdown with a live preview, save drafts,
publish, tag, comment, and follow along by RSS. It's NestJS with MongoDB, and React for the
editor and reader.

Markdown lets you write raw HTML, which means anyone can post `<script>`. Here is how Inkwell
handles that.

## Sanitise on the server, at write time

When a post is saved, the API renders the Markdown with `marked`, then runs the HTML through
`sanitize-html` with an allow-list:

- only known-safe tags (headings, lists, code, tables, images, links and so on);
- links may only use `http`, `https` and `mailto`, so `javascript:` URLs are dropped;
- images must be `https`;
- every link gets `rel="nofollow noopener noreferrer"`.

The safe HTML is stored next to the Markdown, so readers get pre-rendered HTML and the browser
never has to trust user input. As a second layer, the web server sends a Content-Security-Policy
that blocks inline scripts, so even a sanitiser bug wouldn't run code.

## The test that checked the wrong thing

My end-to-end test posted this Markdown:

```md
<script>alert(1)</script><img src=x onerror=alert(2)> [x](javascript:alert(3))
```

and asserted that the rendered HTML didn't contain `script`, `onerror` or `javascript:` anywhere.
It failed. The sanitiser was doing its job: the script tag and the `onerror` handler were gone.
But because the line starts with an HTML tag, Markdown treats the whole line as raw HTML, so
`[x](javascript:alert(3))` is never turned into a link. It stays as plain text on the page, and
plain text can't run.

The fix was to assert on what's actually dangerous, namely tags, event handlers and `javascript:`
link targets:

```ts
expect(html).not.toMatch(/<script|onerror\s*=|href="javascript:/i);
```

A security test should fail when something is unsafe, not when something merely *looks*
suspicious. Otherwise people learn to ignore it.

## Small things that make it feel real

Unique slugs (`-2`, `-3` and so on when titles collide, and readable slugs for Hindi titles too),
reading time, an excerpt for listings, and an RSS feed at `/rss.xml` with the latest published posts.
