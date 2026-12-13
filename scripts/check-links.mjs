// Fails if any page in dist/ links to an internal page or asset that wasn't generated.
// Usage: node scripts/check-links.mjs [distDir] [basePath]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const base = (process.argv[3] ?? process.env.BASE_PATH ?? '/nikhil-dev-blog').replace(/\/$/, '');

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith('.html')) yield p;
  }
}

function resolves(href) {
  const path = decodeURIComponent(href.split(/[?#]/)[0]);
  if (!path.startsWith(`${base}/`) && path !== base) return `outside base path ${base}`;
  const local = join(dist, path.slice(base.length));
  if (existsSync(local) && statSync(local).isFile()) return null;
  if (existsSync(join(local, 'index.html'))) return null;
  return 'no such file';
}

const problems = [];
let pages = 0;
let links = 0;
for (const file of htmlFiles(dist)) {
  pages++;
  const html = readFileSync(file, 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, attr, value] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(value)) continue;
    links++;
    if (value.startsWith('#')) {
      if (value.length > 1 && !ids.has(decodeURIComponent(value.slice(1)))) problems.push(`${relative(dist, file)}: ${attr}="${value}" (missing anchor)`);
      continue;
    }
    const why = resolves(value);
    if (why) problems.push(`${relative(dist, file)}: ${attr}="${value}" (${why})`);
  }
}

for (const required of ['rss.xml', 'sitemap-index.xml', '404.html', 'index.html']) {
  if (!existsSync(join(dist, required))) problems.push(`missing ${required}`);
}
const rss = existsSync(join(dist, 'rss.xml')) ? readFileSync(join(dist, 'rss.xml'), 'utf8') : '';
const items = (rss.match(/<item>/g) ?? []).length;
if (items === 0) problems.push('rss.xml has no items');

if (problems.length) {
  console.error(`✗ ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ ${pages} pages, ${links} internal links and assets, ${items} RSS items: all good`);
