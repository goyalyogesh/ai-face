import Link from 'next/link';
import CheckForm from '@/components/CheckForm';
import { listContent } from '@/lib/content';
import { pageMeta, formatDate } from '@/lib/site';
import { turnstileSiteKey } from '@/lib/turnstile';

export const revalidate = 300;
export const metadata = pageMeta({
  title: 'AI fact-check: check a claim about AI',
  description: 'Heard something about AI that sounds too good, too scary or too strange? Check it against real sources in seconds, and read our reviewed fact-checks.',
  path: '/fact-check',
});

export default async function FactCheck() {
  const checks = await listContent('factcheck');
  return (
    <section className="wrap narrow section">
      <h1 className="page-title">AI fact-check</h1>
      <p className="page-intro">Heard something about AI that sounds too good, too scary or too strange to be true? Check it here. The tool searches the web, reads the sources and gives a plain verdict with links.</p>
      <CheckForm siteKey={turnstileSiteKey()} />
      <h2 className="section-title fc-list-title">Our fact-checks</h2>
      {checks.length ? (
        <div className="list">
          {checks.map((c) => (
            <article key={c.slug} className="card">
              <p className="meta"><span className={`tag verdict-tag verdict-${c.meta.verdict}`}>{c.meta.label}</span><span>{formatDate(c.date)}</span></p>
              <h3><Link href={`/fact-check/${c.slug}`}>{c.title}</Link></h3>
              <p className="card-summary">{c.excerpt}</p>
            </article>
          ))}
        </div>
      ) : <p>Reviewed fact-check articles will appear here.</p>}
    </section>
  );
}
