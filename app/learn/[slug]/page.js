import { notFound } from 'next/navigation';
import { getContent } from '@/lib/content';
import { SITE, NAME, clip, pageMeta, formatDate } from '@/lib/site';
import { Crumbs, JsonLd, Body, breadcrumbLd } from '@/components/Article';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const g = await getContent('learn', (await params).slug);
  if (!g) return {};
  const meta = pageMeta({ title: g.title, description: clip(g.excerpt), path: `/learn/${g.slug}` });
  meta.openGraph = { ...meta.openGraph, type: 'article', publishedTime: g.date, modifiedTime: g.modified };
  return meta;
}

export default async function Guide({ params }) {
  const g = await getContent('learn', (await params).slug);
  if (!g) notFound();
  const url = `${SITE}/learn/${g.slug}`;
  const org = { '@type': 'Organization', name: NAME, url: SITE };
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.title.slice(0, 110), description: g.excerpt, url, mainEntityOfPage: url, datePublished: g.date, dateModified: g.modified, author: org, publisher: org, inLanguage: 'en-CA', image: [`${SITE}/opengraph-image`] },
    breadcrumbLd(SITE, 'Learn', '/learn', g.title, url),
  ];
  if (g.meta.faq?.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.meta.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  return (
    <article className="wrap narrow section story">
      <Crumbs section="Learn" href="/learn" />
      <p className="meta"><span className="tag">{g.meta.level || 'Beginner'}</span><span>For: {g.meta.audience}</span>{g.meta.minutes && <><span aria-hidden="true">·</span><span>{g.meta.minutes} min read</span></>}<span aria-hidden="true">·</span><span>Updated {formatDate(g.modified)}</span></p>
      <h1>{g.title}</h1>
      <p className="lede">{g.excerpt}</p>
      {g.meta.takeaways?.length > 0 && (
        <div className="why-box"><h2>Key takeaways</h2><ul>{g.meta.takeaways.map((t) => <li key={t}>{t}</li>)}</ul></div>
      )}
      <Body html={g.html} />
      {g.meta.faq?.length > 0 && (
        <section className="faq">
          <h2>Common questions</h2>
          {g.meta.faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </section>
      )}
      <p className="disclosure">This guide was drafted with AI assistance and reviewed by a person before publishing. It is general information, not professional advice.</p>
      <JsonLd data={ld} />
    </article>
  );
}
