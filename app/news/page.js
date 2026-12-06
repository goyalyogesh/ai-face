import Link from 'next/link';
import NewsCard from '@/components/NewsCard';
import { listNews } from '@/lib/news';

export const revalidate = 300;

export async function generateMetadata({ searchParams }) {
  const canada = (await searchParams).filter === 'canada';
  return {
    title: canada ? 'Canadian AI news' : 'AI news',
    description: canada
      ? 'AI news from Canada in plain language: policy, startups, research and what it means for you.'
      : 'The latest AI news in plain language, with why each story matters to Canadians.',
    alternates: { canonical: canada ? '/news?filter=canada' : '/news' },
  };
}

export default async function News({ searchParams }) {
  const canada = (await searchParams).filter === 'canada';
  const items = await listNews({ limit: 60, canadian: canada });
  return (
    <section className="wrap section">
      <h1 className="page-title">{canada ? 'Canadian AI news' : 'AI news'}</h1>
      <p className="tabs">
        <Link href="/news" aria-current={!canada ? 'page' : undefined}>All</Link>
        <Link href="/news?filter=canada" aria-current={canada ? 'page' : undefined}>Canada</Link>
      </p>
      {items.length ? <div className="list">{items.map((i) => <NewsCard key={i.slug} item={i} />)}</div> : <p>No stories yet.</p>}
    </section>
  );
}
