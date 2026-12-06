import { ogImage, OG_SIZE } from '@/lib/og';
import { getNews } from '@/lib/news';
import { formatDate } from '@/lib/site';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'AI Face news story';
export const revalidate = 86400;

export default async function Image({ params }) {
  const item = await getNews((await params).slug);
  if (!item) return ogImage({ title: 'AI news, explained for Canadians', footer: 'aiface.ca' });
  return ogImage({
    kicker: item.canadian ? 'Canada' : item.topics?.[0] || 'AI news',
    title: item.title,
    footer: `Source: ${item.source.name} · ${formatDate(item.sourcePublishedAt)}`,
  });
}
