import Link from 'next/link';
import { listContent } from '@/lib/content';
import { CATEGORIES } from '@/lib/tools';
import { pageMeta } from '@/lib/site';

export const revalidate = 300;
export const metadata = pageMeta({
  title: 'AI tools directory with Canadian privacy notes',
  description: 'Popular AI tools explained in plain language: what they do, what they cost, how they use your data, and notes for people in Canada.',
  path: '/tools',
});

export default async function Tools() {
  const tools = (await listContent('tools')).sort((a, b) => a.title.localeCompare(b.title));
  const groups = CATEGORIES.map((c) => [c, tools.filter((t) => t.meta.category === c)]).filter(([, l]) => l.length);
  return (
    <section className="wrap section">
      <h1 className="page-title">AI tools directory</h1>
      <p className="page-intro">Popular AI tools explained in plain language, with what they cost and how they handle your data. We do not rank tools or take payment for listings.</p>
      {groups.length > 1 && <p className="tabs">{groups.map(([c]) => <a key={c} href={`#${c.replace(/\W+/g, '-').toLowerCase()}`}>{c}</a>)}</p>}
      {groups.length ? groups.map(([c, list]) => (
        <div key={c} id={c.replace(/\W+/g, '-').toLowerCase()} className="tool-group">
          <h2 className="section-title">{c}</h2>
          <div className="grid-cards">
            {list.map((t) => (
              <article key={t.slug} className="tile tile-link">
                <p className="meta">{t.meta.canadian && <span className="tag tag-ca">Canadian</span>}<span className="tag">{t.meta.free ? 'Free option' : 'Paid'}</span></p>
                <h3><Link href={`/tools/${t.slug}`}>{t.title}</Link></h3>
                <p>{t.excerpt}</p>
                <p className="tile-more" aria-hidden="true">See details <span>→</span></p>
              </article>
            ))}
          </div>
        </div>
      )) : <p>The first tool reviews are being checked. Check back soon.</p>}
      <p className="disclosure">Prices and privacy terms change often. Each entry shows the date it was last checked and links to its sources.</p>
    </section>
  );
}
