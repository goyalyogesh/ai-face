import Link from 'next/link';
import { formatDate } from '@/lib/site';

export function Meta({ item }) {
  return (
    <p className="meta">
      {item.canadian && <span className="tag tag-ca">Canada</span>}
      {item.topics?.slice(0, 2).map((t) => <span key={t} className="tag">{t}</span>)}
      <span>{item.source.name}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={item.sourcePublishedAt}>{formatDate(item.sourcePublishedAt)}</time>
    </p>
  );
}

export default function NewsCard({ item, lead = false }) {
  return (
    <article className={lead ? 'card card-lead' : 'card'}>
      <Meta item={item} />
      <h3><Link href={`/news/${item.slug}`}>{item.title}</Link></h3>
      <p className="card-summary">{item.summary}</p>
      {lead && <p className="card-why"><strong>Why it matters:</strong> {item.why}</p>}
    </article>
  );
}
