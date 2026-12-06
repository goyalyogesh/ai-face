import { ogImage, OG_SIZE } from '@/lib/og';
import { TAGLINE } from '@/lib/site';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = `AI Face: ${TAGLINE}`;

export default function Image() {
  return ogImage({ kicker: 'aiface.ca', title: 'What happened in AI, and why it matters to you.', footer: `${TAGLINE}. Free, plain-language AI news.` });
}
