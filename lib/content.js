// Storage for the Learn, Events, Tools and Fact-check sections.
// Each item is a WordPress post in the section's category. Structured fields (dates, prices, verdicts...)
// travel with the post as JSON in a hidden <div class="aiface-meta" data-json="..."> at the end of the body,
// so they survive editing in WordPress. Drafts are invisible on the site until published in WordPress.
//
// Item shape: { slug, title, excerpt, html, meta, date, modified, status }
// Without WP_URL (local development) items live in data/<type>.json.
import fs from 'node:fs/promises';
import path from 'node:path';
import sanitizeHtml from 'sanitize-html';
import { WP, wp, termId, esc, unesc } from './store.js';

export const TYPES = {
  learn: 'Learn',
  events: 'Events',
  tools: 'Tools',
  factcheck: 'Fact-check',
};

const META_RE = /<div class="aiface-meta" data-json="([^"]*)"[^>]*>\s*<\/div>/;

function decodeAttr(s) {
  return s.replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

// Safe subset of HTML for rendering post bodies (they can be edited in WordPress).
export function cleanHtml(html) {
  return sanitizeHtml(html, {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'b', 'i', 'a', 'blockquote', 'br', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'code', 'figure', 'figcaption'],
    allowedAttributes: { a: ['href', 'rel', 'target'], '*': ['class', 'id'] },
    allowedSchemes: ['https', 'http', 'mailto'],
    transformTags: { a: (tag, attribs) => ({ tagName: 'a', attribs: /^https?:/.test(attribs.href || '') && !attribs.href.startsWith(process.env.SITE_URL || 'https://aiface.ca') ? { ...attribs, rel: 'nofollow noopener', target: '_blank' } : attribs }) },
  });
}

function fromPost(p) {
  const raw = p.content?.raw ?? p.content?.rendered ?? '';
  const m = raw.match(META_RE);
  let meta = {};
  try { meta = m ? JSON.parse(decodeAttr(m[1])) : {}; } catch { meta = {}; }
  return {
    slug: p.slug,
    title: unesc(p.title?.raw ?? p.title?.rendered ?? ''),
    excerpt: unesc(p.excerpt?.raw ?? p.excerpt?.rendered ?? ''),
    html: cleanHtml(raw.replace(META_RE, '')),
    meta,
    date: p.date_gmt + 'Z',
    modified: (p.modified_gmt || p.date_gmt) + 'Z',
    status: p.status,
  };
}

export const withMeta = (html, meta) => `${html}\n<div class="aiface-meta" data-json="${esc(JSON.stringify(meta))}"></div>`;

/* ---------------- local JSON (development only) ---------------- */
const file = (type) => path.join(process.cwd(), 'data', `${type}.json`);
async function readLocal(type) { try { return JSON.parse(await fs.readFile(file(type), 'utf8')); } catch { return []; } }

/* ---------------- public API ---------------- */

export async function listContent(type, { limit = 100, status = 'publish' } = {}) {
  try {
    if (!WP()) return (await readLocal(type)).filter((i) => status === 'any' || i.status === status).slice(0, limit);
    const cat = await termId('categories', TYPES[type]);
    if (!cat) return [];
    const authed = status !== 'publish';
    const posts = await wp(`posts?categories=${cat}&per_page=${Math.min(limit, 100)}&status=${status === 'any' ? 'publish,draft,pending' : status}${authed ? '&context=edit' : ''}`, { authed });
    return posts.map(fromPost);
  } catch (e) {
    console.error(`[content] list ${type} failed:`, e.message);
    return [];
  }
}

export async function getContent(type, slug) {
  try {
    if (!WP()) return (await readLocal(type)).find((i) => i.slug === slug && i.status === 'publish') || null;
    const cat = await termId('categories', TYPES[type]);
    const posts = await wp(`posts?slug=${encodeURIComponent(slug)}&categories=${cat}`);
    return posts[0] ? fromPost(posts[0]) : null;
  } catch (e) {
    console.error(`[content] get ${type}/${slug} failed:`, e.message);
    return null;
  }
}

// Slugs that already exist in the section, in any status (to avoid duplicates).
export async function existingSlugs(type) {
  if (!WP()) return new Set((await readLocal(type)).map((i) => i.slug));
  const cat = await termId('categories', TYPES[type], true);
  const out = new Set();
  for (let page = 1; page < 10; page++) {
    const posts = await wp(`posts?categories=${cat}&per_page=100&page=${page}&status=publish,draft,pending,private&context=edit&_fields=slug`, { authed: true }).catch(() => []);
    posts.forEach((p) => out.add(p.slug));
    if (posts.length < 100) break;
  }
  return out;
}

// Creates a post. status: 'publish' or 'draft'.
export async function createContent(type, { title, slug, excerpt, html, meta = {}, status = 'draft', tags = [] }) {
  const body = withMeta(html, meta);
  if (!WP()) {
    const all = await readLocal(type);
    all.unshift({ slug, title, excerpt, html: cleanHtml(html), meta, date: new Date().toISOString(), modified: new Date().toISOString(), status });
    await fs.mkdir(path.dirname(file(type)), { recursive: true });
    await fs.writeFile(file(type), JSON.stringify(all, null, 2));
    return;
  }
  const categories = [await termId('categories', TYPES[type], true)];
  const tagIds = await Promise.all(tags.map((t) => termId('tags', t, true)));
  await wp('posts', { method: 'POST', body: { title, slug, status, excerpt, content: body, categories, tags: tagIds } });
}

export const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').slice(0, 80).replace(/-$/, '');
