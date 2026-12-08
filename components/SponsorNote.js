// "Supported by" credit for sponsors. Only renders in sections listed in SPONSOR_SECTIONS
// (Learn, Events, newsletter), so sponsors can never appear on Tools, Fact-check or news.
import { SPONSORS, SPONSOR_SECTIONS } from '@/lib/site';

export default function SponsorNote({ section }) {
  if (!SPONSOR_SECTIONS.includes(section)) return null;
  const list = SPONSORS.filter((s) => s.sections?.includes(section));
  if (!list.length) return null;
  return (
    <p className="sponsor-note">
      <span className="sponsor-label">Supported by</span>{' '}
      {list.map((s, i) => <span key={s.name}>{i > 0 && ', '}<a href={s.url} rel="sponsored noopener" target="_blank">{s.name}</a></span>)}
      <span className="sponsor-why">. Sponsors have no say over what we publish. <a href="/support#independence">Our funding policy</a></span>
    </p>
  );
}
