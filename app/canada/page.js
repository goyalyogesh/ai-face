import NewsList from '@/components/NewsList';
import { listNews } from '@/lib/news';
import { pageMeta } from '@/lib/site';

export const revalidate = 300;
export const metadata = pageMeta({
  title: 'Canadian AI news: policy, startups and research',
  description: 'AI news from Canada in plain language: federal and provincial policy, Canadian startups, research institutes and what it all means for you.',
  path: '/canada',
});

export default async function Canada() {
  return <NewsList current="canada" title="Canadian AI news" intro="AI stories from Canada, or that clearly affect people in Canada." items={await listNews({ limit: 100, canadian: true })} />;
}
