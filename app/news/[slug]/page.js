import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Meta } from '@/components/NewsCard';
import NewsletterForm from '@/components/NewsletterForm';
import { getNews, listNews } from '@/lib/news';
import { SITE, NAME, clip, pageMeta } from '@/lib/site';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const item = await getNews((await params).slug);
  if (!item) return {};
  const meta = pageMeta({ title: item.title, description: clip(item.summary), path: `/news/${item.slug}` });
  meta.openGraph = { ...meta.openGraph, type: 'article', publishedTime: item.date, section: item.canadian ? 'Canada' : 'AI news', tags: item.topics };
  return meta;
}

export default async function Story({ params }) {
  const item = await getNews((await params).slug);
  if (!item) notFound();
  const more = (await listNews({ limit: 5 })).filter((i) => i.slug !== item.slug).slice(0, 4);
  const url = `${SITE}/news/${item.slug}`;
  const org = { '@type': 'Organization', name: NAME, url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/apple-icon` } };
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'NewsArticle', headline: item.title.slice(0, 110), description: item.summary,
      image: [`${url}/opengraph-image`], datePublished: item.date, dateModified: item.date,
      mainEntityOfPage: url, url, author: org, publisher: org, inLanguage: 'en-CA',
      articleSection: item.canadian ? 'Canada' : 'AI news', keywords: item.topics?.join(', '),
      isBasedOn: { '@type': 'NewsArticle', url: item.source.url, publisher: { '@type': 'Organization', name: item.source.name } },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'AI news', item: `${SITE}/news` },
        { '@type': 'ListItem', position: 3, name: item.title, item: url },
      ],
    },
  ];
  return (
    <article className="wrap narrow section story">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href="/news">AI news</Link></nav>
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
      {item.correction && <p className="correction">{item.correction}</p>}
      <aside className="nl-inline">
        <h2>Get AI news like this once a week</h2>
        <p>One short, free email with the stories that matter to Canadians.</p>
        <NewsletterForm source="news-story" compact />
      </aside>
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
