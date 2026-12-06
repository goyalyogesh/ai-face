import { notFound } from 'next/navigation';
import { getContent } from '@/lib/content';
import { SITE, clip, pageMeta, formatDay } from '@/lib/site';
import { Crumbs, JsonLd, Body, breadcrumbLd } from '@/components/Article';

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const t = await getContent('tools', (await params).slug);
  if (!t) return {};
  return pageMeta({ title: `${t.title}: what it does, price and privacy`, description: clip(t.excerpt), path: `/tools/${t.slug}` });
}

export default async function Tool({ params }) {
  const t = await getContent('tools', (await params).slug);
  if (!t) notFound();
  const url = `${SITE}/tools/${t.slug}`;
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: t.title, description: t.excerpt,
      applicationCategory: 'BusinessApplication', operatingSystem: 'Web', url: t.meta.website || url,
      ...(t.meta.maker && { publisher: { '@type': 'Organization', name: t.meta.maker.split(',')[0] } }),
    },
    breadcrumbLd(SITE, 'Tools', '/tools', t.title, url),
  ];
  return (
    <article className="wrap narrow section story">
      <Crumbs section="Tools" href="/tools" />
      <p className="meta">{t.meta.canadian && <span className="tag tag-ca">Canadian company</span>}<span className="tag">{t.meta.category}</span><span>{t.meta.maker}</span></p>
      <h1>{t.title}</h1>
      <div className="facts">
        <div><span>Price</span><strong>{t.meta.pricing}</strong></div>
        <div><span>Free option</span><strong>{t.meta.free ? 'Yes' : 'No'}</strong></div>
        <div><span>Last checked</span><strong>{t.meta.checked ? formatDay(t.meta.checked) : '—'}</strong></div>
      </div>
      {t.meta.website && <p className="source-line"><a href={t.meta.website} rel="nofollow noopener" target="_blank">Official website ↗</a></p>}
      <Body html={t.html} />
      <p className="disclosure">This entry was researched with AI assistance from the sources listed and reviewed by a person. AI Face is not paid by any tool maker. Prices and policies change; check the official pages before you decide.</p>
      <JsonLd data={ld} />
    </article>
  );
}
