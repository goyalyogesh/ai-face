import NewsletterForm from '@/components/NewsletterForm';
import SponsorNote from '@/components/SponsorNote';
import { NAME, pageMeta } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Weekly AI newsletter for Canadians',
  description: `One short, free email a week: the AI news that matters to Canadians, a plain-language guide and upcoming events. From ${NAME}.`,
  path: '/newsletter',
});

export default function Newsletter() {
  return (
    <section className="wrap narrow section">
      <h1 className="page-title">The AI Face weekly email</h1>
      <p className="page-intro">One short email a week with the AI news that matters to people in Canada, explained in plain language. Free, no hype, and easy to unsubscribe from. The first issue is coming soon: sign up now to get it.</p>
      <div className="nl-box">
        <h2>What you get each week</h2>
        <ul className="nl-list">
          <li>The five AI stories worth knowing about, with why each one matters to you</li>
          <li>One practical guide, such as spotting AI scams or using chatbots safely</li>
          <li>Upcoming AI events in Canada, many of them free</li>
          <li>A quick fact-check of an AI claim going around</li>
        </ul>
        <NewsletterForm source="newsletter-page" />
        <SponsorNote section="newsletter" />
      </div>
      <p className="muted-note">We only use your email to send this newsletter. We never sell or share it. Each email has an unsubscribe link.</p>
    </section>
  );
}
