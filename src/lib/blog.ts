import { marked } from 'marked';

export interface Post {
  slug: string;
  title: string;
  date: string;
  summary: string;
  html: string;
  minutes: number;
}

const files = import.meta.glob('../content/blog/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function parse(path: string, src: string): Post {
  const slug = path.split('/').pop()!.replace(/\.md$/, '');
  const meta: Record<string, string> = {};
  let body = src;
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (m) {
    body = src.slice(m[0].length);
    m[1].split(/\r?\n/).forEach((line) => {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    });
  }
  const words = body.split(/\s+/).length;
  return {
    slug,
    title: meta.title ?? slug,
    date: meta.date ?? '',
    summary: meta.summary ?? '',
    html: marked.parse(body, { async: false }) as string,
    minutes: Math.max(1, Math.round(words / 220)),
  };
}

export const posts: Post[] = Object.entries(files)
  .map(([p, s]) => parse(p, s))
  .sort((a, b) => (a.date < b.date ? 1 : -1));
