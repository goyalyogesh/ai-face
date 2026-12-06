import { SITE } from '@/lib/site';
import { listNews } from '@/lib/news';

export const revalidate = 3600;

export default async function sitemap() {
  const news = await listNews({ limit: 100 });
  return [
    { url: SITE, changeFrequency: 'hourly', priority: 1 },
    { url: `${SITE}/news`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${SITE}/canada`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${SITE}/about`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    ...news.map((n) => ({ url: `${SITE}/news/${n.slug}`, lastModified: n.date, priority: 0.7 })),
  ];
}
