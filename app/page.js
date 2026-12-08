import Link from 'next/link';
import NewsCard from '@/components/NewsCard';
import NewsletterForm from '@/components/NewsletterForm';
import { listNews } from '@/lib/news';
import { TAGLINE, SECTIONS, formatDay } from '@/lib/site';
import { upcomingEvents } from '@/lib/events';

export const revalidate = 300;

export default async function Home() {
  const [latest, canada, events] = await Promise.all([listNews({ limit: 13 }), listNews({ limit: 4, canadian: true }), upcomingEvents(3)]);
  const [lead, ...rest] = latest;

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">{TAGLINE}</p>
          <h1>What happened in AI, and <em>why it matters to you.</em></h1>
          <p className="hero-intro">Short, plain-language summaries of the AI news that affects Canadians, every one linked to its original source. Free, no jargon, no hype.</p>
        </div>
      </section>

      {lead ? (
        <section className="wrap section">
          <div className="grid-home">
            <div>
              <h2 className="section-title">Latest</h2>
              <NewsCard item={lead} lead />
              <div className="list">{rest.slice(0, 6).map((i) => <NewsCard key={i.slug} item={i} />)}</div>
              <p><Link className="more" href="/news">All news →</Link></p>
            </div>
            <aside className="side">
              <h2 className="section-title">In Canada</h2>
              {canada.length ? canada.map((i) => (
                <article key={i.slug} className="side-item">
                  <h3><Link href={`/news/${i.slug}`}>{i.title}</Link></h3>
                  <p>{i.source.name}</p>
                </article>
              )) : <p>No Canadian stories yet.</p>}
              <p><Link className="more" href="/canada">More Canadian AI news →</Link></p>
              {events.length > 0 && (
                <>
                  <h2 className="section-title side-gap">Upcoming events</h2>
                  {events.map((e) => (
                    <article key={e.slug} className="side-item">
                      <h3><Link href={`/events/${e.slug}`}>{e.title}</Link></h3>
                      <p>{formatDay(e.meta.start)} · {e.meta.city}</p>
                    </article>
                  ))}
                  <p><Link className="more" href="/events">All events →</Link></p>
                </>
              )}
              <div className="side-cta">
                <h2>Heard a claim about AI?</h2>
                <p>Check it against real sources in seconds.</p>
                <Link className="btn" href="/fact-check">Check a claim</Link>
              </div>
            </aside>
          </div>
        </section>
      ) : (
        <section className="wrap section"><p>The first stories are on their way. Check back soon.</p></section>
      )}

      <section className="nl-band">
        <div className="wrap nl-band-inner">
          <div>
            <h2>AI news for Canadians, once a week</h2>
            <p>One short, free email: the stories that matter, a practical guide and upcoming events. No hype, no spam.</p>
          </div>
          <NewsletterForm source="home" compact />
        </div>
      </section>

      <section className="coming">
        <div className="wrap">
          <h2 className="section-title">Explore AI Face</h2>
          <div className="coming-grid">
            {SECTIONS.map((c) => (
              <Link key={c.href} href={c.href} className="coming-card section-card"><h3>{c.title} →</h3><p>{c.text}</p></Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
