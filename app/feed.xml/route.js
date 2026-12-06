// RSS feed of the latest stories: /feed.xml
import { listNews } from '@/lib/news';
import { SITE, NAME, TAGLINE, DESCRIPTION } from '@/lib/site';

export const revalidate = 600;
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET() {
  const items = await listNews({ limit: 30 });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${x(`${NAME}: ${TAGLINE}`)}</title>
<link>${SITE}</link>
<description>${x(DESCRIPTION)}</description>
<language>en-ca</language>
<atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${items.map((i) => `<item>
<title>${x(i.title)}</title>
<link>${SITE}/news/${i.slug}</link>
<guid isPermaLink="true">${SITE}/news/${i.slug}</guid>
<pubDate>${new Date(i.date).toUTCString()}</pubDate>
<description>${x(`${i.summary} Why it matters: ${i.why}`)}</description>
${(i.topics || []).map((t) => `<category>${x(t)}</category>`).join('')}
</item>`).join('\n')}
</channel>
</rss>`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
