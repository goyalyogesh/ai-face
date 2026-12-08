import Link from 'next/link';
import NewsletterForm from '@/components/NewsletterForm';
import Stats from '@/components/Stats';
import { siteStats } from '@/lib/stats';
import { NAME, CONTACT_EMAIL, DONATE_URL, FUNDERS, pageMeta } from '@/lib/site';

export const revalidate = 3600;
export const metadata = pageMeta({
  title: 'Support AI Face',
  description: `${NAME} is a free, ad-free public-education project explaining AI to Canadians. Here is how you or your organization can help, and how we are funded.`,
  path: '/support',
});

export default async function Support() {
  const stats = await siteStats();
  return (
    <article className="wrap narrow section prose">
      <h1 className="page-title">Support {NAME}</h1>
      <p className="lede">{NAME} helps people in Canada understand artificial intelligence: what is happening, what it means for them, and how to use it safely. It is free to read, has no ads and no paywall, and we want to keep it that way.</p>

      <h2>What we have built so far</h2>
      <Stats stats={stats} />

      <h2>Ways to help</h2>
      <div className="help-grid">
        <div className="help-card">
          <h3>Get the weekly email</h3>
          <p>The simplest way to support us. One short email a week, free.</p>
          <NewsletterForm source="support-page" compact />
        </div>
        <div className="help-card">
          <h3>Make a donation</h3>
          {DONATE_URL ? (
            <>
              <p>Donations pay for hosting, research tools and the time to keep everything accurate.</p>
              <a className="btn" href={DONATE_URL} rel="noopener" target="_blank">Donate to {NAME}</a>
            </>
          ) : (
            <p>Online donations are coming soon. If you would like to help now, email <a href={`mailto:${CONTACT_EMAIL}?subject=Donating%20to%20AI%20Face`}>{CONTACT_EMAIL}</a>.</p>
          )}
        </div>
        <div className="help-card">
          <h3>Sponsor or partner with us</h3>
          <p>Companies, foundations, libraries, schools and community groups can sponsor our guides, events listings or newsletter, or work with us on AI-literacy projects.</p>
          <a className="btn-ghost btn" href={`mailto:${CONTACT_EMAIL}?subject=Partnering%20with%20AI%20Face`}>Contact us</a>
        </div>
        <div className="help-card">
          <h3>Share and tell us</h3>
          <p>Share a guide with someone who needs it, tell us about an AI event in your area, or let us know when we get something wrong.</p>
          <Link href="/standards#corrections">How to report an error →</Link>
        </div>
      </div>

      <h2 id="sponsorship">What sponsors get</h2>
      <ul>
        <li>A clearly labelled “Supported by” credit with a link, on our Learn guides, Events listings or weekly email.</li>
        <li>A mention on this page as a funder.</li>
        <li>The chance to help people in Canada use AI safely and confidently.</li>
      </ul>

      <h2 id="independence">Our funding and independence policy</h2>
      <ul>
        <li><strong>No paid content.</strong> Sponsors and funders never choose, review, approve or change what we publish.</li>
        <li><strong>No paid placement.</strong> We do not take payment to list, rank or review a product in our Tools directory, and we never show sponsors on the Tools or Fact-check pages.</li>
        <li><strong>No ads or tracking for advertisers.</strong> We do not sell or share reader data.</li>
        <li><strong>Clear labels.</strong> Any sponsor credit is labelled “Supported by” and its link is marked as sponsored.</li>
        <li><strong>Conflicts of interest.</strong> If we write about a company or organization that funds us, we say so in that article.</li>
        <li><strong>Openness.</strong> Every funder and sponsor is listed below.</li>
      </ul>

      <h2 id="funders">Who funds us</h2>
      {FUNDERS.length ? (
        <ul>{FUNDERS.map((f) => <li key={f.name}><a href={f.url} rel="noopener" target="_blank">{f.name}</a>{f.type && ` (${f.type}${f.since ? `, since ${f.since}` : ''})`}</li>)}</ul>
      ) : (
        <p>{NAME} is currently run and paid for by its founder. Any future funders and sponsors will be listed here.</p>
      )}

      <p>Read more about <Link href="/about">who we are</Link> and our <Link href="/standards">editorial standards</Link>.</p>
    </article>
  );
}
