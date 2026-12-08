import SponsorNote from '@/components/SponsorNote';
import Link from 'next/link';
import { upcomingEvents } from '@/lib/events';
import { pageMeta, formatDay } from '@/lib/site';

export const revalidate = 300;
export const metadata = pageMeta({
  title: 'Upcoming AI events in Canada',
  description: 'AI conferences, meetups, workshops and webinars across Canada, updated every week. Toronto, Montréal, Vancouver, Edmonton, Waterloo and online.',
  path: '/events',
});

const month = (ymd) => formatDay(ymd, { month: 'long', year: 'numeric' });

export default async function Events() {
  const events = await upcomingEvents();
  const byMonth = events.reduce((acc, e) => { (acc[month(e.meta.start)] ||= []).push(e); return acc; }, {});
  return (
    <section className="wrap section">
      <h1 className="page-title">Upcoming AI events in Canada</h1>
      <p className="page-intro">Conferences, meetups, workshops and webinars about AI, updated every week. Always confirm details on the official event page.</p>
      <SponsorNote section="events" />
      {events.length ? Object.entries(byMonth).map(([m, list]) => (
        <div key={m} className="event-month">
          <h2 className="section-title">{m}</h2>
          {list.map((e) => (
            <article key={e.slug} className="event">
              <div className="event-date" aria-hidden="true">
                <span>{formatDay(e.meta.start, { month: 'short' })}</span>
                <strong>{formatDay(e.meta.start, { day: 'numeric' })}</strong>
              </div>
              <div>
                <h3><Link href={`/events/${e.slug}`}>{e.title}</Link></h3>
                <p className="meta">
                  <span>{e.meta.start === e.meta.end ? formatDay(e.meta.start) : `${formatDay(e.meta.start)} – ${formatDay(e.meta.end)}`}</span>
                  <span aria-hidden="true">·</span><span>{e.meta.city}{e.meta.province && e.meta.province !== 'Online' ? `, ${e.meta.province}` : ''}</span>
                  {e.meta.online && <span className="tag">Online option</span>}
                  {e.meta.cost === 'Free' && <span className="tag tag-ca">Free</span>}
                </p>
                <p className="card-summary">{e.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      )) : <p>No upcoming events listed yet. New events are added every week.</p>}
    </section>
  );
}
