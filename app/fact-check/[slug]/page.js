import { notFound } from 'next/navigation';
import { getContent } from '@/lib/content';
import { SITE, NAME, clip, pageMeta, formatDate } from '@/lib/site';
import { Crumbs, JsonLd, Body, breadcrumbLd } from '@/components/Article';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const c = await getContent('factcheck', (await params).slug);
  if (!c) return {};
  return pageMeta({ title: c.title, description: clip(`${c.meta.label}: ${c.excerpt}`), path: `/fact-check/${c.slug}` });
}

export default async function FactCheckArticle({ params }) {
  const c = await getContent('factcheck', (await params).slug);
  if (!c) notFound();
  const url = `${SITE}/fact-check/${c.slug}`;
  const org = { '@type': 'Organization', name: NAME, url: SITE };
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'ClaimReview', url, claimReviewed: c.meta.claim, datePublished: c.date, author: org,
      reviewRating: { '@type': 'Rating', ratingValue: c.meta.rating || 1, bestRating: 5, worstRating: 1, alternateName: c.meta.label },
      itemReviewed: { '@type': 'Claim', name: c.meta.claim },
    },
    breadcrumbLd(SITE, 'Fact-check', '/fact-check', c.title, url),
  ];
  return (
    <article className="wrap narrow section story">
      <Crumbs section="Fact-check" href="/fact-check" />
      <p className="meta"><span>Published {formatDate(c.date)}</span></p>
      <h1>{c.title}</h1>
      <div className={`verdict verdict-${c.meta.verdict}`}>
        <p className="verdict-label">{c.meta.label}</p>
        <p className="verdict-head">{c.excerpt}</p>
      </div>
      <Body html={c.html} />
      <p className="disclosure">Researched with AI assistance and reviewed by a person before publishing. Spotted an error? Tell us and we will correct it.</p>
      <JsonLd data={ld} />
    </article>
  );
}
