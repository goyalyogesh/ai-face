// Where news items are kept.
// - WordPress (production): set WP_URL, e.g. https://aiface.ca/cms. Writing also needs WP_USER and WP_APP_PASSWORD.
// - Local JSON files in data/ (development and preview): used when WP_URL is not set.
//
// Item shape: { slug, title, summary, why, topics[], canadian, importance,
//               source: { name, url }, sourcePublishedAt, date }
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { normalizeTopics } from './topics.js';

export function normalizeUrl(u) {
  try {
    const url = new URL(u);
    [...url.searchParams.keys()].filter((k) => k.startsWith('utm_')).forEach((k) => url.searchParams.delete(k));
    url.hash = '';
    return url.toString().replace(/\/$/, '');
  } catch { return u; }
}
export const urlHash = (u) => crypto.createHash('sha1').update(normalizeUrl(u)).digest('hex').slice(0, 12);

export function makeSlug(title, url) {
  const base = title.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').slice(0, 70).replace(/-$/, '');
  return `${base}-${urlHash(url).slice(0, 6)}`;
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const unesc = (s) => String(s).replace(/<[^>]*>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();

/* ---------------- Local JSON store ---------------- */

const DATA = path.join(process.cwd(), 'data');
async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(path.join(DATA, file), 'utf8')); } catch { return fallback; }
}
async function writeJson(file, value) {
  await fs.mkdir(DATA, { recursive: true });
  await fs.writeFile(path.join(DATA, file), JSON.stringify(value, null, 2));
}

const local = {
  async list({ limit = 30, canadian = false } = {}) {
    const all = await readJson('news.json', []);
    return all.filter((i) => !canadian || i.canadian).sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
  },
  async get(slug) { return (await readJson('news.json', [])).find((i) => i.slug === slug) || null; },
  async seen() { return new Set(await readJson('seen.json', [])); },
  async markSeen(hashes) {
    const prev = await readJson('seen.json', []);
    await writeJson('seen.json', [...new Set([...hashes, ...prev])].slice(0, 5000));
  },
  async add(item) {
    const all = await readJson('news.json', []);
    all.unshift(item);
    await writeJson('news.json', all.slice(0, 1000));
  },
};

/* ---------------- WordPress store ---------------- */

export const WP = () => process.env.WP_URL?.replace(/\/$/, '');
const auth = () => 'Basic ' + Buffer.from(`${process.env.WP_USER}:${process.env.WP_APP_PASSWORD}`).toString('base64');

// Read errors on public pages. While the site is running, re-throw: Next.js then keeps serving the
// last good cached page and retries later, instead of caching an empty list or a 404 because
// WordPress had a brief outage. During `next build` fall back, so a WordPress blip cannot fail a deploy.
export function readFailed(label, e, fallback) {
  console.error(`${label} failed:`, e.message);
  if (process.env.NEXT_PHASE === 'phase-production-build') return fallback;
  throw e;
}

export async function wp(pathname, { method = 'GET', body, authed = false, revalidate = 300 } = {}) {
  const res = await fetch(`${WP()}/wp-json/wp/v2/${pathname}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(authed || method !== 'GET' ? { Authorization: auth() } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    ...(method === 'GET' && !authed ? { next: { revalidate } } : { cache: 'no-store' }),
  });
  if (!res.ok) throw new Error(`WordPress ${method} ${pathname}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

const termCache = {};
export async function termId(taxonomy, name, create = false) {
  const key = `${taxonomy}:${name}`;
  if (termCache[key]) return termCache[key];
  const slug = name.toLowerCase().replace(/[^\w]+/g, '-');
  const found = await wp(`${taxonomy}?slug=${encodeURIComponent(slug)}`, { revalidate: 3600 });
  if (found[0]) return (termCache[key] = found[0].id);
  if (!create) return null;
  return (termCache[key] = (await wp(taxonomy, { method: 'POST', body: { name, slug } })).id);
}

function toHtml(item) {
  const d = new Date(item.sourcePublishedAt).toLocaleDateString('en-CA', { dateStyle: 'medium' });
  return `<p class="summary">${esc(item.summary)}</p>
<h2>Why it matters</h2>
<p class="why">${esc(item.why)}</p>
<p class="source" data-importance="${item.importance}" data-published="${esc(item.sourcePublishedAt)}">Source: <a href="${esc(item.source.url)}" rel="nofollow noopener" target="_blank">${esc(item.source.name)}</a>, ${esc(d)}</p>`;
}

function fromPost(p, canadaId) {
  const html = p.content?.rendered || '';
  const pick = (cls) => unesc(html.match(new RegExp(`<p class="${cls}"[^>]*>([\\s\\S]*?)</p>`))?.[1] || '');
  const src = html.match(/<p class="source"[^>]*>[\s\S]*?<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
  const tags = (p._embedded?.['wp:term'] || []).flat().filter((t) => t.taxonomy === 'post_tag').map((t) => unesc(t.name));
  return {
    slug: p.slug,
    title: unesc(p.title.rendered),
    summary: pick('summary'),
    why: pick('why'),
    // Optional: add <p class="correction">Correction, 8 Dec 2026: …</p> to the post in WordPress.
    correction: pick('correction'),
    topics: normalizeTopics(tags),
    canadian: p.categories?.includes(canadaId) || false,
    importance: Number(html.match(/data-importance="(\d)"/)?.[1] || 3),
    source: { url: src ? unesc(src[1]) : '', name: src ? unesc(src[2]) : '' },
    sourcePublishedAt: html.match(/data-published="([^"]+)"/)?.[1] || p.date_gmt + 'Z',
    date: p.date_gmt + 'Z',
  };
}

const SEEN_SLUG = 'aiface-seen-urls';

const wordpress = {
  async list({ limit = 30, canadian = false } = {}) {
    const [newsId, canadaId] = await Promise.all([termId('categories', 'News'), termId('categories', 'Canada')]);
    if (!newsId) return [];
    const cats = canadian && canadaId ? `&categories=${canadaId}` : `&categories=${newsId}`;
    const posts = await wp(`posts?per_page=${Math.min(limit, 100)}${cats}&_embed=wp:term`);
    return posts.map((p) => fromPost(p, canadaId));
  },
  async get(slug) {
    const [posts, canadaId] = await Promise.all([wp(`posts?slug=${encodeURIComponent(slug)}&_embed=wp:term`), termId('categories', 'Canada')]);
    return posts[0] ? fromPost(posts[0], canadaId) : null;
  },
  // The list of already-processed story URLs lives in a private WordPress page, as JSON.
  async seenPage() {
    const pages = await wp(`pages?slug=${SEEN_SLUG}&status=private&context=edit`, { authed: true });
    return pages[0] || null;
  },
  async seen() {
    const page = await this.seenPage();
    try { return new Set(JSON.parse(page?.content?.raw || '[]')); } catch { return new Set(); }
  },
  async markSeen(hashes) {
    const page = await this.seenPage();
    let prev = [];
    try { prev = JSON.parse(page?.content?.raw || '[]'); } catch {}
    const content = JSON.stringify([...new Set([...hashes, ...prev])].slice(0, 5000));
    if (page) await wp(`pages/${page.id}`, { method: 'POST', body: { content } });
    else await wp('pages', { method: 'POST', body: { title: 'AI Face: processed story URLs (do not edit)', slug: SEEN_SLUG, status: 'private', content } });
  },
  async add(item) {
    const categories = [await termId('categories', 'News', true)];
    if (item.canadian) categories.push(await termId('categories', 'Canada', true));
    const tags = await Promise.all(item.topics.map((t) => termId('tags', t, true)));
    await wp('posts', {
      method: 'POST',
      body: { title: item.title, slug: item.slug, status: 'publish', excerpt: item.summary, content: toHtml(item), categories, tags },
    });
  },
};

// Rewrites the body of an existing post (used to repair posts after a format change).
wordpress.rewrite = async (item) => {
  const [post] = await wp(`posts?slug=${encodeURIComponent(item.slug)}`, { authed: true });
  if (post) await wp(`posts/${post.id}`, { method: 'POST', body: { content: toHtml(item) } });
  return !!post;
};

export const store = () => (WP() ? wordpress : local);
