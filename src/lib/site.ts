export const SITE = {
  title: 'Nikhil Ahir',
  description: 'Notes from building full-stack and AI projects: what I made, the decisions behind it, and what broke along the way.',
  author: 'Nikhil Ahir',
  github: 'https://github.com/NikhilAhir03',
};

/** Prefix an internal path with the configured base, e.g. url('/blog/') → '/nikhil-dev-blog/blog/'. */
export function url(path: string, base: string = import.meta.env.BASE_URL): string {
  const b = base.endsWith('/') ? base : `${base}/`;
  const p = path.replace(/^\/+/, '');
  return `${b}${p}`;
}

export function readingTime(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, (code) => code.split(/\s+/).slice(0, Math.ceil(code.split(/\s+/).length / 3)).join(' '))
    .replace(/[#>*_`[\]()!-]/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

type Datable = { id: string; data: { pubDate: Date; draft?: boolean } };

/** Newest first; posts published the same day keep a stable order by id. Drafts only show in dev. */
export function publishedSorted<T extends Datable>(posts: T[], includeDrafts = false): T[] {
  return posts
    .filter((p) => includeDrafts || !p.data.draft)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.id.localeCompare(b.id));
}

export function tagCounts(posts: { data: { tags: string[] } }[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const p of posts) for (const t of p.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
