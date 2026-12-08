import Link from 'next/link';
import NewsFilters from '@/components/NewsFilters';

export default function NewsList({ title, intro, items, current }) {
  return (
    <section className="wrap section">
      <h1 className="page-title">{title}</h1>
      {intro && <p className="page-intro">{intro}</p>}
      <p className="tabs">
        <Link href="/news" aria-current={current === 'all' ? 'page' : undefined}>All</Link>
        <Link href="/canada" aria-current={current === 'canada' ? 'page' : undefined}>Canada</Link>
      </p>
      {items.length ? <NewsFilters items={items} showCanada={current !== 'canada'} /> : <p>No stories yet.</p>}
    </section>
  );
}
