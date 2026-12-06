// Site-wide settings. Change names, tagline and navigation here.
export const SITE = 'https://aiface.ca';
export const NAME = 'AI Face';
export const TAGLINE = 'AI, explained for Canadians';
export const DESCRIPTION =
  'Plain-language AI news, events and guides for Canadians. What happened in AI, and why it matters to you.';

export const NAV = [
  { href: '/news', label: 'News' },
  { href: '/news?filter=canada', label: 'Canada' },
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
