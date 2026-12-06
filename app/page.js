import Link from 'next/link';
import NewsCard from '@/components/NewsCard';
import { listNews } from '@/lib/news';
import { TAGLINE, COMING } from '@/lib/site';

export const revalidate = 300;

export default async function Home() {
  const [latest, canada] = await Promise.all([listNews({ limit: 13 }), listNews({ limit: 4, canadian: true })]);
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
              <p><Link className="more" href="/news?filter=canada">More Canadian AI news →</Link></p>
            </aside>
          </div>
        </section>
      ) : (
        <section className="wrap section"><p>The first stories are on their way. Check back soon.</p></section>
      )}

      <section className="coming">
        <div className="wrap">
          <h2 className="section-title">Coming to AI Face</h2>
          <div className="coming-grid">
            {COMING.map((c) => (
              <div key={c.title} className="coming-card"><h3>{c.title}</h3><p>{c.text}</p></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
