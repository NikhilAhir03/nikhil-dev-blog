import { describe, expect, it } from 'vitest';
import { formatDate, publishedSorted, readingTime, tagCounts, url } from './site.ts';

describe('url', () => {
  it('joins the base and the path with exactly one slash', () => {
    expect(url('/blog/', '/nikhil-dev-blog/')).toBe('/nikhil-dev-blog/blog/');
    expect(url('blog/', '/nikhil-dev-blog')).toBe('/nikhil-dev-blog/blog/');
    expect(url('/', '/')).toBe('/');
    expect(url('/rss.xml', '/')).toBe('/rss.xml');
  });
});

describe('readingTime', () => {
  it('is at least a minute and roughly 220 words a minute', () => {
    expect(readingTime('hello')).toBe(1);
    expect(readingTime(Array(1100).fill('word').join(' '))).toBe(5);
  });

  it('counts code blocks at a third of their length', () => {
    const code = '```\n' + Array(660).fill('x').join(' ') + '\n```';
    expect(readingTime(code)).toBe(1);
  });
});

describe('posts', () => {
  const post = (id: string, d: string, draft = false, tags: string[] = []) => ({ id, data: { pubDate: new Date(d), draft, tags } });

  it('sorts newest first, ties by id, and hides drafts', () => {
    const posts = [post('b', '2026-12-01'), post('a', '2026-12-01'), post('c', '2026-12-10'), post('d', '2026-12-12', true)];
    expect(publishedSorted(posts).map((p) => p.id)).toEqual(['c', 'a', 'b']);
    expect(publishedSorted(posts, true)[0]!.id).toBe('d');
  });

  it('counts tags, most used first', () => {
    expect(tagCounts([post('a', '2026-01-01', false, ['node', 'postgres']), post('b', '2026-01-01', false, ['postgres'])])).toEqual([
      ['postgres', 2],
      ['node', 1],
    ]);
  });

  it('formats dates in UTC so builds do not depend on the machine time zone', () => {
    expect(formatDate(new Date('2026-12-13'))).toBe('13 Dec 2026');
  });
});
