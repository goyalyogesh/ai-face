// Learn guides: Claude drafts an evergreen, plain-language guide; it is saved as a WordPress DRAFT
// for the owner to read and publish.
import { z } from 'zod';
import { askJSON } from './claude.js';
import { esc } from './store.js';
import { createContent, existingSlugs, slugify } from './content.js';

export const STARTER_TOPICS = [
  'What is AI? A plain-language introduction for everyone',
  'How to use AI chatbots safely and protect your privacy',
  'How to spot AI scams, voice clones and deepfakes',
  'AI for small business owners: where to start',
  'How to write good prompts and get better answers from AI',
  'AI and your job: practical ways to prepare',
  'Helping kids and teens use AI wisely: a guide for parents',
  'Common AI terms explained in plain language',
];

const Guide = z.object({
  title: z.string().describe('Clear title in sentence case (only the first word and proper nouns capitalized), at most 70 characters.'),
  summary: z.string().describe('Two sentences saying who the guide is for and what they will learn. At most 300 characters.'),
  audience: z.string().describe('Who it is for, e.g. "Everyone", "Parents", "Small business owners".'),
  level: z.enum(['Beginner', 'Intermediate']),
  sections: z.array(z.object({
    heading: z.string(),
    paragraphs: z.array(z.string()).describe('1 to 3 short paragraphs.'),
    bullets: z.array(z.string()).describe('Optional list of short practical points; empty if none.'),
  })).describe('4 to 7 sections.'),
  takeaways: z.array(z.string()).describe('3 to 5 one-line key takeaways.'),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).describe('3 to 4 common questions with short answers.'),
});

const SYSTEM = `You write guides for AI Face (aiface.ca), a free, non-profit site that explains AI to people in Canada in plain language.
Readers are not technical: students, parents, seniors, workers, small business owners.

Rules:
- Plain words, short sentences, Canadian spelling (colour, centre, organization). Explain any technical term the first time.
- Practical and calm: no hype, no fear-mongering, no product promotion.
- Evergreen: do not state statistics, prices, dates, version numbers or claims about specific current laws, because they go out of date and cannot be checked here. Speak in general terms instead.
- Do not include URLs or name specific apps unless the topic needs an example, and then only well-known ones.
- Where it helps, mention that Canadians can turn to official sources such as the Government of Canada or the Canadian Anti-Fraud Centre, without inventing specific programs.
- Do not give legal, financial or medical advice; suggest asking a qualified professional where relevant.`;

export function guideHtml(g) {
  const parts = [];
  for (const s of g.sections) {
    parts.push(`<h2>${esc(s.heading)}</h2>`);
    s.paragraphs.forEach((p) => parts.push(`<p>${esc(p)}</p>`));
    if (s.bullets?.length) parts.push(`<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`);
  }
  return parts.join('\n');
}

// facts: optional text of facts the owner has checked. The guide may state these exactly, and
// nothing else specific (other dates, figures or legal details stay general).
export async function draftGuide(topic, facts = '') {
  const prompt = facts
    ? `Write a guide on this topic: ${topic}\n\nVerified facts (checked by the editor). You may state these, exactly as given, as an exception to the evergreen rule. Do not add other specific dates, figures or legal details beyond them, and do not stretch them:\n${facts}`
    : `Write a guide on this topic: ${topic}`;
  const g = await askJSON({ system: SYSTEM, prompt, schema: Guide, effort: 'medium', maxTokens: 16000, feature: 'learn' });
  if (!g) throw new Error(`no guide returned for "${topic}"`);
  const minutes = Math.max(2, Math.round(JSON.stringify(g.sections).split(/\s+/).length / 200));
  return {
    title: g.title,
    slug: slugify(g.title),
    excerpt: g.summary,
    html: guideHtml(g),
    meta: { audience: g.audience, level: g.level, minutes, takeaways: g.takeaways, faq: g.faq },
  };
}

// Drafts guides for the given topics, skipping titles that already exist. Returns created titles.
export async function draftGuides(topics, log = console.log, facts = '') {
  const existing = await existingSlugs('learn');
  const created = [];
  for (const topic of topics) {
    try {
      const guide = await draftGuide(topic, facts);
      if (existing.has(guide.slug)) { log(`exists: ${guide.title}`); continue; }
      await createContent('learn', { ...guide, status: 'draft', tags: [guide.meta.audience] });
      existing.add(guide.slug);
      created.push(guide.title);
      log(`drafted: ${guide.title}`);
    } catch (e) {
      log(`failed: ${topic}: ${e.message}`);
    }
  }
  return created;
}
