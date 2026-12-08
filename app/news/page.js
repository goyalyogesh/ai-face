import NewsList from '@/components/NewsList';
import { listNews } from '@/lib/news';
import { pageMeta } from '@/lib/site';

export const revalidate = 300;
export const metadata = pageMeta({
  title: 'Latest AI news, in plain language',
  description: 'The latest artificial intelligence news explained in plain language, with why each story matters to Canadians. Every summary links to its source.',
  path: '/news',
});

export default async function News() {
  return <NewsList current="all" title="AI news" intro="The latest AI stories, summarized in plain language with a note on why each one matters." items={await listNews({ limit: 100 })} />;
}
