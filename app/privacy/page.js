import { NAME, GA_ID, CONTACT_EMAIL, pageMeta } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Privacy policy',
  description: `How ${NAME} handles information about visitors, cookies and analytics.`,
  path: '/privacy',
});

export default function Privacy() {
  return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">Privacy policy</h1>
      <p>Last updated: 8 December 2026</p>
      <p>{NAME} (aiface.ca) is a free, non-commercial educational website. We do not sell, rent or share personal information, show advertising, or ask you to create an account.</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Server logs.</strong> Like most websites, our hosting provider (Hostinger) keeps standard technical logs, such as IP address, browser type and pages requested, to run and secure the service.</li>
        {GA_ID ? (
          <li><strong>Analytics, only with your consent.</strong> If you click Accept on the cookie notice, we use Google Analytics to count visits and see which pages are read. It sets cookies and collects information such as your device, browser, approximate location and the pages you visit. Google processes this for us, possibly outside Canada. If you decline, analytics cookies are not set. You can change your choice at any time with the “Cookie choices” link at the bottom of every page, or block cookies in your browser.</li>
        ) : (
          <li><strong>No analytics cookies.</strong> We do not currently use analytics or tracking cookies.</li>
        )}
        <li><strong>Newsletter.</strong> If you sign up for our weekly email, we keep your email address and a record of your consent (the date, the page you signed up on and the wording you agreed to), as Canada’s anti-spam law requires. We use it only to send the newsletter. When we start sending, we may use an email service provider to deliver it, which will process your address for that purpose only. You can unsubscribe at any time with the link in each email, or by emailing us, and we will delete your address.</li>
        <li><strong>Fact-check tool.</strong> The claim you type is sent to an AI model (Claude, by Anthropic) and used in web searches to check it. Do not include personal information in a claim. To stop automated abuse, the tool uses Cloudflare Turnstile, which checks that a person is using the page. Cloudflare processes technical information such as your IP address and browser details for this check, possibly outside Canada; it does not use it for advertising.</li>
      </ul>

      <h2>Links to other websites</h2>
      <p>Each story links to its original source. Those websites have their own privacy policies, which apply once you leave {NAME}.</p>

      <h2>How content is produced</h2>
      <p>Summaries are written with the help of an AI model (Claude, by Anthropic) from publicly available news articles. Apart from claims you choose to submit to the fact-check tool, no information about visitors is sent to the AI model.</p>

      <h2>Your rights</h2>
      <p>Under Canadian privacy law (PIPEDA, and Quebec’s Law 25 for Quebec residents) you can ask what personal information we hold about you and ask us to correct or delete it.{CONTACT_EMAIL && <> Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</>}</p>

      <h2>Changes</h2>
      <p>If this policy changes, we will update the date at the top of this page.</p>
    </article>
  );
}
