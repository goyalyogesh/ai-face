import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Meta } from '@/components/NewsCard';
import { getNews, listNews } from '@/lib/news';
import { SITE, NAME } from '@/lib/site';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const item = await getNews((await params).slug);
  if (!item) return {};
  return {
    title: item.title,
    description: item.summary.slice(0, 160),
    alternates: { canonical: `/news/${item.slug}` },
    openGraph: { type: 'article', title: item.title, description: item.summary, publishedTime: item.date },
  };
}

export default async function Story({ params }) {
  const item = await getNews((await params).slug);
  if (!item) notFound();
  const more = (await listNews({ limit: 5 })).filter((i) => i.slug !== item.slug).slice(0, 4);
  const org = { '@type': 'Organization', name: NAME, url: SITE };
  const ld = {
    '@context': 'https://schema.org', '@type': 'NewsArticle', headline: item.title, description: item.summary,
    datePublished: item.date, mainEntityOfPage: `${SITE}/news/${item.slug}`, author: org, publisher: org,
    isBasedOn: item.source.url,
  };
  return (
    <article className="wrap narrow section story">
      <p className="crumbs"><Link href="/news">← AI news</Link></p>
      <Meta item={item} />
      <h1>{item.title}</h1>
      <p className="lede">{item.summary}</p>
      <div className="why-box">
        <h2>Why it matters</h2>
        <p>{item.why}</p>
      </div>
      <p className="source-line">
        Read the full story at <a href={item.source.url} rel="nofollow noopener" target="_blank">{item.source.name} ↗</a>
      </p>
      <p className="disclosure">This summary was written with AI assistance from the source above. It may leave out details; the original article is the authority.</p>
      {more.length > 0 && (
        <aside className="more-box">
          <h2 className="section-title">More AI news</h2>
          <ul>{more.map((m) => <li key={m.slug}><Link href={`/news/${m.slug}`}>{m.title}</Link></li>)}</ul>
        </aside>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </article>
  );
}
