// Site-wide settings. Change names, tagline and navigation here.
export const SITE = 'https://aiface.ca';
export const NAME = 'AI Face';
export const TAGLINE = 'AI, explained for Canadians';
export const DESCRIPTION =
  'Plain-language AI news, events and guides for Canadians. What happened in AI, and why it matters to you.';

// Google Analytics 4 measurement ID, e.g. 'G-ABC123XYZ'. Empty = analytics off.
export const GA_ID = 'G-MNVBTGCZ80';
// Google Search Console HTML-tag verification code (the content="..." value). Empty = no tag.
// Not needed if the site is verified with a DNS TXT record instead.
export const GOOGLE_VERIFICATION = '';
// IndexNow key (public by design; the same value is in public/<key>.txt). Tells Bing and others about new stories.
// Public contact email for corrections and privacy requests (shown on Privacy and About). Empty = hidden.
export const CONTACT_EMAIL = 'hello@tracheainc.com';
export const INDEXNOW_KEY = '2820dbd47f6c3a0bd7d158f6539c770e';

export const NAV = [
  { href: '/news', label: 'News' },
  { href: '/canada', label: 'Canada' },
  { href: '/about', label: 'About' },
];

// Sections planned for later phases, shown on the home page and About.
export const COMING = [
  { title: 'Learn', text: 'Short guides on AI for everyday life, work and small business.' },
  { title: 'Events', text: 'AI meetups, conferences and webinars across Canada.' },
  { title: 'Tools directory', text: 'AI tools reviewed in plain language, with Canadian privacy notes.' },
  { title: 'Fact-check', text: 'Viral AI claims checked against sources.' },
];

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-CA', { dateStyle: 'medium', timeZone: 'America/Toronto' });
}

// Cuts text to a length at a word boundary, for meta descriptions.
export function clip(text, max = 155) {
  if (!text || text.length <= max) return text || '';
  return text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,;:.\s]+$/, '') + '…';
}

// Page metadata with matching Open Graph and X (Twitter) tags and a canonical URL.
export function pageMeta({ title, description, path, ...extra }) {
  const full = `${title} | ${NAME}`;
  return {
    title, description, alternates: { canonical: path },
    openGraph: { title: full, description, url: path, ...(extra.openGraph || {}) },
    twitter: { card: 'summary_large_image', title: full, description },
  };
}
