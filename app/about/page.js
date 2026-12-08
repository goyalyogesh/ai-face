import Link from 'next/link';
import Stats from '@/components/Stats';
import { siteStats } from '@/lib/stats';
import { SECTIONS, NAME, CONTACT_EMAIL, pageMeta } from '@/lib/site';

export const revalidate = 3600;

export const metadata = pageMeta({
  title: 'About and editorial policy',
  description: `What ${NAME} is, how news is chosen and summarized, and how AI is used on this site.`,
  path: '/about',
});

export default async function About() {
  const stats = await siteStats();
  return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">About {NAME}</h1>
      <p>{NAME} explains artificial intelligence news in plain language for people in Canada. It is a free public-education project: no ads, no paywall, and we never sell reader data.</p>
      <p>AI is changing quickly, and most coverage is written for experts or investors. We write for everyone else: students, parents, seniors, workers and small business owners who want to know what is happening and what it means for them.</p>

      <h2>Our mission</h2>
      <p>To help everyone in Canada understand artificial intelligence well enough to use it safely, spot scams and misinformation, and take part in decisions about how AI is used in their lives, work and communities.</p>

      <h2>By the numbers</h2>
      <Stats stats={stats} />

      <h2>How stories are chosen and written</h2>
      <ul>
        <li>We follow reliable sources, including Canadian news outlets, Government of Canada announcements, research institutes and the main AI companies.</li>
        <li>Each new story is reviewed with the help of an AI model (Claude, by Anthropic). It decides whether the story is about AI, whether it is useful to a general reader, and whether it repeats a story already covered.</li>
        <li>The summary and the “Why it matters” note are written from the source’s own reporting, in our own words. We do not copy articles.</li>
        <li>Every story links to its original source. The original is always the authority; read it for the full picture.</li>
      </ul>

      <h2>Use of AI on this site</h2>
      <ul>
        <li><strong>News</strong> and <strong>events</strong> are found and summarized automatically with AI assistance, and checked regularly by a person. Each event link is verified before it is listed.</li>
        <li><strong>Learn guides</strong>, <strong>tool entries</strong> and <strong>fact-check articles</strong> are drafted with AI assistance and published only after a person has reviewed them.</li>
        <li>The <strong>Check a claim</strong> tool answers instantly using AI and web search. Its answers are not reviewed by a person, so always look at the sources it lists.</li>
      </ul>
      <p>AI can make mistakes. If you spot an error, please tell us and we will correct it.</p>

      <h2>Funding and independence</h2>
      <p>{NAME} is currently run and paid for by its founder. We have no ads and we take no payment for coverage or for listings in our Tools directory. Sponsors and funders never influence what we publish. See <Link href="/support">how to support us</Link>, our <Link href="/support#independence">funding policy</Link> and our <Link href="/standards">editorial standards and corrections policy</Link>.</p>

      <h2>Contact</h2>
      <p>Corrections, questions or suggestions: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

      <h2>What you will find here</h2>
      <ul>{SECTIONS.map((c) => <li key={c.title}><a href={c.href}><strong>{c.title}</strong></a>: {c.text}</li>)}</ul>

      <h2>Not advice</h2>
      <p>Content on {NAME} is general information, not legal, financial, medical or professional advice.</p>
    </article>
  );
}
