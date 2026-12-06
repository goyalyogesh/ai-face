import { notFound } from 'next/navigation';
import { getContent } from '@/lib/content';
import { SITE, clip, pageMeta, formatDay } from '@/lib/site';
import { Crumbs, JsonLd, breadcrumbLd } from '@/components/Article';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const e = await getContent('events', (await params).slug);
  if (!e) return {};
  return pageMeta({ title: `${e.title} (${formatDay(e.meta.start)}, ${e.meta.city})`, description: clip(e.excerpt), path: `/events/${e.slug}` });
}

export default async function Event({ params }) {
  const e = await getContent('events', (await params).slug);
  if (!e) notFound();
  const m = e.meta;
  const url = `${SITE}/events/${e.slug}`;
  const place = m.province === 'Online'
    ? { '@type': 'VirtualLocation', url: m.url }
    : { '@type': 'Place', name: m.venue || m.city, address: { '@type': 'PostalAddress', addressLocality: m.city, addressRegion: m.province, addressCountry: 'CA' } };
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Event', name: e.title, description: e.excerpt, startDate: m.start, endDate: m.end,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: m.province === 'Online' ? 'https://schema.org/OnlineEventAttendanceMode' : m.online ? 'https://schema.org/MixedEventAttendanceMode' : 'https://schema.org/OfflineEventAttendanceMode',
      location: place, organizer: { '@type': 'Organization', name: m.organizer, url: m.url }, url: m.url,
      ...(m.cost === 'Free' && { isAccessibleForFree: true }),
    },
    breadcrumbLd(SITE, 'Events', '/events', e.title, url),
  ];
  const past = (m.end || m.start) < new Date().toISOString().slice(0, 10);
  return (
    <article className="wrap narrow section story">
      <Crumbs section="Events" href="/events" />
      {past && <p className="notice">This event has ended.</p>}
      <p className="meta"><span className="tag">{m.audience}</span>{m.cost === 'Free' && <span className="tag tag-ca">Free</span>}</p>
      <h1>{e.title}</h1>
      <p className="lede">{e.excerpt}</p>
      <div className="facts">
        <div><span>When</span><strong>{m.start === m.end ? formatDay(m.start, { dateStyle: 'full' }) : `${formatDay(m.start)} – ${formatDay(m.end)}`}</strong></div>
        <div><span>Where</span><strong>{[m.venue, m.city, m.province !== 'Online' ? m.province : ''].filter(Boolean).join(', ')}{m.online ? ' · online option' : ''}</strong></div>
        <div><span>Organizer</span><strong>{m.organizer}</strong></div>
        <div><span>Cost</span><strong>{m.cost}</strong></div>
      </div>
      <p className="source-line"><a href={m.url} rel="nofollow noopener" target="_blank">Official event page and registration ↗</a></p>
      <p className="disclosure">Found automatically and checked against the official page. Dates and details can change, so confirm on the organizer’s site before you go. AI Face is not affiliated with this event.</p>
      <JsonLd data={ld} />
    </article>
  );
}
