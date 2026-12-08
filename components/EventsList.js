'use client';
// Upcoming events grouped by month, with a location filter (city buttons, plus "Online" when any
// event has an online option). Filtering happens in the browser; the choice is kept in the address
// (?city=Toronto) so a filtered view can be shared.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { formatDay } from '@/lib/site';

const ONLINE = 'Online';
const month = (ymd) => formatDay(ymd, { month: 'long', year: 'numeric' });
const matches = (e, city) => !city || (city === ONLINE ? e.meta.online || e.meta.province === ONLINE : e.meta.city === city);

export default function EventsList({ events }) {
  const [city, setCity] = useState('');

  useEffect(() => { setCity(new URLSearchParams(window.location.search).get('city') || ''); }, []);

  const choose = (c) => {
    const next = city === c ? '' : c;
    setCity(next);
    window.history.replaceState(null, '', next ? `?city=${encodeURIComponent(next)}` : window.location.pathname);
  };

  // Cities with events, most events first, then "Online" last.
  const places = useMemo(() => {
    const count = {};
    events.forEach((e) => { if (e.meta.city && e.meta.city !== ONLINE) count[e.meta.city] = (count[e.meta.city] || 0) + 1; });
    const list = Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([c, n]) => ({ c, n }));
    const online = events.filter((e) => matches(e, ONLINE)).length;
    if (online) list.push({ c: ONLINE, n: online });
    return list;
  }, [events]);

  const shown = events.filter((e) => matches(e, city));
  const byMonth = shown.reduce((acc, e) => { (acc[month(e.meta.start)] ||= []).push(e); return acc; }, {});

  if (!events.length) return <p>No upcoming events listed yet. New events are added every week.</p>;

  return (
    <>
      {places.length > 1 && (
        <div className="filters" role="search" aria-label="Filter events">
          <div className="filter-topics" role="group" aria-label="Location" style={{ marginTop: 0 }}>
            <button type="button" className="chip" aria-pressed={!city} onClick={() => choose('')}>All locations</button>
            {places.map(({ c, n }) => (
              <button key={c} type="button" className="chip" aria-pressed={city === c} onClick={() => choose(c)}>
                {c} <span className="chip-n">{n}</span>
              </button>
            ))}
          </div>
          <p className="filter-status" aria-live="polite">
            {city ? `Showing ${shown.length} of ${events.length} events` : `${events.length} upcoming events`}
            {city && <button type="button" className="filter-clear" onClick={() => choose('')}>Show all</button>}
          </p>
        </div>
      )}
      {shown.length ? Object.entries(byMonth).map(([m, list]) => (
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
                  <span aria-hidden="true">·</span><span>{e.meta.city}{e.meta.province && e.meta.province !== ONLINE ? `, ${e.meta.province}` : ''}</span>
                  {e.meta.online && <span className="tag">Online option</span>}
                  {e.meta.cost === 'Free' && <span className="tag tag-ca">Free</span>}
                </p>
                <p className="card-summary">{e.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      )) : <p className="notice">No upcoming events in {city} right now. <button type="button" className="filter-clear" onClick={() => choose('')}>Show all events</button></p>}
    </>
  );
}
