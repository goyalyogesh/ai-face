import { COMING, NAME, CONTACT_EMAIL, pageMeta } from '@/lib/site';

export const metadata = pageMeta({
  title: 'About and editorial policy',
  description: `What ${NAME} is, how news is chosen and summarized, and how AI is used on this site.`,
  path: '/about',
});

export default function About() {
  return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">About {NAME}</h1>
      <p>{NAME} explains artificial intelligence news in plain language for people in Canada. It is a free, non-commercial educational project: no ads, no paywall, nothing to sell.</p>
      <p>AI is changing quickly, and most coverage is written for experts or investors. We write for everyone else: students, parents, seniors, workers and small business owners who want to know what is happening and what it means for them.</p>

      <h2>How stories are chosen and written</h2>
      <ul>
        <li>We follow reliable sources, including Canadian news outlets, Government of Canada announcements, research institutes and the main AI companies.</li>
        <li>Each new story is reviewed with the help of an AI model (Claude, by Anthropic). It decides whether the story is about AI, whether it is useful to a general reader, and whether it repeats a story already covered.</li>
        <li>The summary and the “Why it matters” note are written from the source’s own reporting, in our own words. We do not copy articles.</li>
        <li>Every story links to its original source. The original is always the authority; read it for the full picture.</li>
      </ul>

      <h2>Use of AI on this site</h2>
      <p>News summaries are produced automatically with AI assistance and checked regularly by a person. AI can make mistakes. If you spot an error, please tell us and we will correct it.</p>

      <h2>Contact</h2>
      <p>Corrections, questions or suggestions: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

      <h2>What is coming</h2>
      <ul>{COMING.map((c) => <li key={c.title}><strong>{c.title}:</strong> {c.text}</li>)}</ul>

      <h2>Not advice</h2>
      <p>Content on {NAME} is general information, not legal, financial, medical or professional advice.</p>
    </article>
  );
}
