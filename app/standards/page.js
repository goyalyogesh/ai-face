import Link from 'next/link';
import { NAME, CONTACT_EMAIL, pageMeta } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Editorial standards and corrections',
  description: `How ${NAME} checks facts, uses AI, stays independent from funders, and corrects mistakes.`,
  path: '/standards',
});

export default function Standards() {
  return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">Editorial standards and corrections</h1>
      <p className="lede">Our goal is to help people in Canada understand AI accurately. These are the rules we follow to earn and keep your trust.</p>

      <h2>Accuracy and sources</h2>
      <ul>
        <li>Every news summary links to its original source, and only uses facts reported in that source.</li>
        <li>We prefer official sources, research institutions and established news outlets.</li>
        <li>Guides avoid statistics, prices and legal details that go out of date quickly. Where those matter, we point to official sources such as the Government of Canada.</li>
        <li>Tool entries show when they were last checked and link to the company’s own pages.</li>
      </ul>

      <h2>Plain language and fairness</h2>
      <ul>
        <li>We write for people who are not technical, using short sentences and explaining any jargon.</li>
        <li>We avoid hype and fear. We describe both benefits and risks.</li>
        <li>We do not take sides in politics. We explain what rules and proposals say and who they affect.</li>
      </ul>

      <h2>How we use AI</h2>
      <p>We use AI tools to find and summarize news, draft guides and check claims, and a person oversees the site. Learn guides, tool entries and fact-check articles are read by a person before they are published. Read the details on our <Link href="/about">About page</Link>.</p>

      <h2>Independence</h2>
      <p>Funders and sponsors never influence what we publish, and we never take payment for placement in our Tools directory or Fact-check section. See our <Link href="/support#independence">funding and independence policy</Link> and the list of <Link href="/support#funders">who funds us</Link>.</p>

      <h2 id="corrections">Corrections</h2>
      <p>We make mistakes, and AI tools can too. When we get something wrong, we fix it.</p>
      <ul>
        <li><strong>How to report an error:</strong> email <a href={`mailto:${CONTACT_EMAIL}?subject=Correction`}>{CONTACT_EMAIL}</a> with the page link and what is wrong. A source helps.</li>
        <li><strong>What we do:</strong> we review every report, usually within a few days. If something is wrong, we correct the page.</li>
        <li><strong>How corrections are shown:</strong> when a correction changes the meaning of a story, guide or fact-check, we add a note on that page saying what changed and when. Small fixes such as typos are corrected without a note.</li>
        <li><strong>Removals:</strong> we remove a story only in rare cases, such as when the original source is withdrawn as false.</li>
      </ul>

      <h2>Accessibility</h2>
      <p>We aim to make {NAME} easy to read and use for everyone, including people using screen readers or keyboard navigation. If something does not work for you, please tell us.</p>

      <h2>Contact</h2>
      <p>Questions about these standards: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </article>
  );
}
