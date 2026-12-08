// Public "by the numbers" figures for /about and /support (useful for grant applications and sponsors).
import { WP, termId } from './store.js';

async function count(category) {
  const id = await termId('categories', category);
  if (!id) return 0;
  const res = await fetch(`${WP()}/wp-json/wp/v2/posts?categories=${id}&per_page=1&_fields=id`, { next: { revalidate: 3600 } });
  return Number(res.headers.get('x-wp-total') || 0);
}

export async function siteStats() {
  if (!WP()) return null;
  try {
    const [news, canada, learn, tools, factchecks, events] = await Promise.all(['News', 'Canada', 'Learn', 'Tools', 'Fact-check', 'Events'].map(count));
    return { news, canada, learn, tools, factchecks, events };
  } catch (e) {
    console.error('[stats] failed', e.message);
    return null;
  }
}
