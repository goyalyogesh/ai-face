import { SITE } from '@/lib/site';
import { listNews } from '@/lib/news';
import { listContent } from '@/lib/content';
import { upcomingEvents } from '@/lib/events';

export const revalidate = 3600;

export default async function sitemap() {
  const [news, learn, tools, checks, events] = await Promise.all([listNews({ limit: 100 }), listContent('learn'), listContent('tools'), listContent('factcheck'), upcomingEvents()]);
  return [
    { url: SITE, changeFrequency: 'hourly', priority: 1 },
    { url: `${SITE}/news`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${SITE}/canada`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${SITE}/learn`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE}/events`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE}/tools`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE}/fact-check`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE}/about`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE}/newsletter`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE}/support`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE}/standards`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    ...news.map((n) => ({ url: `${SITE}/news/${n.slug}`, lastModified: n.date, priority: 0.7 })),
    ...learn.map((g) => ({ url: `${SITE}/learn/${g.slug}`, lastModified: g.modified, priority: 0.8 })),
    ...tools.map((t) => ({ url: `${SITE}/tools/${t.slug}`, lastModified: t.modified, priority: 0.7 })),
    ...checks.map((c) => ({ url: `${SITE}/fact-check/${c.slug}`, lastModified: c.modified, priority: 0.7 })),
    ...events.map((e) => ({ url: `${SITE}/events/${e.slug}`, lastModified: e.modified, priority: 0.6 })),
  ];
}
