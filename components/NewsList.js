import Link from 'next/link';
import NewsCard from '@/components/NewsCard';

export default function NewsList({ title, intro, items, current }) {
  return (
    <section className="wrap section">
      <h1 className="page-title">{title}</h1>
      {intro && <p className="page-intro">{intro}</p>}
      <p className="tabs">
        <Link href="/news" aria-current={current === 'all' ? 'page' : undefined}>All</Link>
        <Link href="/canada" aria-current={current === 'canada' ? 'page' : undefined}>Canada</Link>
      </p>
      {items.length ? <div className="list">{items.map((i) => <NewsCard key={i.slug} item={i} />)}</div> : <p>No stories yet.</p>}
    </section>
  );
}
