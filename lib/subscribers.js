// Newsletter subscribers. Each subscriber is a PRIVATE WordPress post in the "Subscribers" category
// (never shown on the site). It keeps a record of consent as required by Canada's anti-spam law (CASL):
// the email, when and where they signed up, and the exact consent wording they agreed to.
// Export: `npm run content -- subscribers` prints a CSV to import into any email service.
import crypto from 'node:crypto';
import { WP, wp, termId } from './store.js';
import { withMeta } from './content.js';

export const CONSENT_TEXT = 'Yes, send me the AI Face weekly email. I can unsubscribe at any time.';

const slugFor = (email) => 'sub-' + crypto.createHash('sha256').update(email).digest('hex').slice(0, 24);
export const validEmail = (e) => /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(e) && e.length <= 254;

// Returns 'added' or 'exists'.
export async function addSubscriber(email, source) {
  if (!WP()) throw new Error('WordPress is not configured');
  email = email.trim().toLowerCase();
  const slug = slugFor(email);
  const found = await wp(`posts?slug=${slug}&status=private`, { authed: true });
  if (found.length) return 'exists';
  const cat = await termId('categories', 'Subscribers', true);
  const meta = { email, consent: CONSENT_TEXT, consentAt: new Date().toISOString(), source: String(source || '').slice(0, 100), status: 'subscribed' };
  await wp('posts', { method: 'POST', body: { title: 'Newsletter subscriber', slug, status: 'private', categories: [cat], content: withMeta('<p>Newsletter subscriber (private).</p>', meta) } });
  return 'added';
}

export async function listSubscribers() {
  const cat = await termId('categories', 'Subscribers');
  if (!cat) return [];
  const out = [];
  for (let page = 1; ; page++) {
    const posts = await wp(`posts?categories=${cat}&status=private&context=edit&per_page=100&page=${page}`, { authed: true }).catch(() => []);
    for (const p of posts) {
      const m = p.content?.raw?.match(/data-json="([^"]*)"/);
      if (m) try { out.push(JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))); } catch {}
    }
    if (posts.length < 100) break;
  }
  return out;
}
