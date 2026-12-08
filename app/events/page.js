import SponsorNote from '@/components/SponsorNote';
import EventsList from '@/components/EventsList';
import { upcomingEvents } from '@/lib/events';
import { pageMeta } from '@/lib/site';

export const revalidate = 300;
export const metadata = pageMeta({
  title: 'Upcoming AI events in Canada',
  description: 'AI conferences, meetups, workshops and webinars across Canada, updated every week. Toronto, Montréal, Vancouver, Edmonton, Waterloo and online.',
  path: '/events',
});

export default async function Events() {
  // Only the fields the list needs go to the browser.
  const events = (await upcomingEvents()).map(({ slug, title, excerpt, meta }) => ({ slug, title, excerpt, meta: { start: meta.start, end: meta.end, city: meta.city, province: meta.province, online: meta.online, cost: meta.cost } }));
  return (
    <section className="wrap section">
      <h1 className="page-title">Upcoming AI events in Canada</h1>
      <p className="page-intro">Conferences, meetups, workshops and webinars about AI, updated every week. Always confirm details on the official event page.</p>
      <SponsorNote section="events" />
      <EventsList events={events} />
    </section>
  );
}
