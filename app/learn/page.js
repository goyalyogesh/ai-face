import SponsorNote from '@/components/SponsorNote';
import Link from 'next/link';
import { listContent } from '@/lib/content';
import { pageMeta } from '@/lib/site';

export const revalidate = 300;
export const metadata = pageMeta({
  title: 'Learn AI: plain-language guides for Canadians',
  description: 'Free, plain-language guides to artificial intelligence: what AI is, how to use chatbots safely, spotting AI scams, AI for small business and more.',
  path: '/learn',
});

export default async function Learn() {
  const guides = await listContent('learn');
  return (
    <section className="wrap section">
      <h1 className="page-title">Learn</h1>
      <p className="page-intro">Short, practical guides to AI for everyday life, work and small business. No jargon, no hype.</p>
      <SponsorNote section="learn" />
      {guides.length ? (
        <div className="grid-cards">
          {guides.map((g) => (
            <article key={g.slug} className="tile tile-link">
              <p className="meta"><span className="tag">{g.meta.level || 'Beginner'}</span><span>{g.meta.audience}</span>{g.meta.minutes && <><span aria-hidden="true">·</span><span>{g.meta.minutes} min read</span></>}</p>
              <h2><Link href={`/learn/${g.slug}`}>{g.title}</Link></h2>
              <p>{g.excerpt}</p>
              <p className="tile-more" aria-hidden="true">Read the guide <span>→</span></p>
            </article>
          ))}
        </div>
      ) : <p>The first guides are being reviewed. Check back soon.</p>}
    </section>
  );
}
