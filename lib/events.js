// Events: once a week Claude searches the web for upcoming AI events in Canada. Each event is checked
// (link came from the search results, date is upcoming, official page mentions the event) and then
// PUBLISHED automatically. Runs from app/api/cron/events/route.js or `npm run events`.
import { z } from 'zod';
import { researchJSON, fromResults } from './claude.js';
import { esc } from './store.js';
import { createContent, existingSlugs, listContent, slugify } from './content.js';
import { stripHtml } from './feeds.js';

const PROVINCES = ['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT', 'Online'];

const Found = z.object({
  events: z.array(z.object({
    name: z.string(),
    ai_is_main_topic: z.boolean().describe('True only if artificial intelligence is the main subject of the event, not a side topic.'),
    start: z.string().describe('Start date, YYYY-MM-DD, exactly as published.'),
    end: z.string().describe('End date, YYYY-MM-DD; same as start for one-day events.'),
    city: z.string().describe('City, or "Online".'),
    province: z.enum(PROVINCES),
    venue: z.string().describe('Venue name if published, else empty.'),
    online: z.boolean().describe('True if it can be attended online.'),
    organizer: z.string(),
    url: z.string().describe('Official event page URL from your search results.'),
    cost: z.enum(['Free', 'Paid', 'Unknown']),
    audience: z.enum(['General public', 'Professionals', 'Developers & researchers', 'Students', 'Business']),
    description: z.string().describe('One or two plain sentences about what the event is.'),
  })),
});

const SYSTEM = `You find upcoming artificial intelligence events in Canada for AI Face (aiface.ca), a non-profit site for Canadians.
Search the web for conferences, meetups, workshops, public talks and webinars about AI that take place in Canada (or online, run by Canadian organizations).

Rules:
- Only include events whose official page you found in your search results, with a clearly published date.
- Copy dates exactly as published. Never guess a date or a city.
- Skip past events, events without a date, job fairs, sales webinars and paid-promotion listings.
- Prefer a mix of cities and audiences, including events open to the general public.
- Plain words and Canadian spelling in descriptions.`;

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d) => new Date(Date.now() + d * 86400e3).toISOString().slice(0, 10);

async function pageMentions(url, name) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AIFaceEvents/1.0)' }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return null; // could not check (blocked or down)
    const text = stripHtml(await res.text()).toLowerCase();
    const words = name.toLowerCase().split(/[^a-z0-9à-ÿ]+/).filter((w) => w.length > 3);
    if (!words.length) return true;
    return words.filter((w) => text.includes(w)).length / words.length >= 0.6;
  } catch {
    return null;
  }
}

function eventHtml(e) {
  const when = e.start === e.end ? e.start : `${e.start} to ${e.end}`;
  return [
    `<p>${esc(e.description)}</p>`,
    `<ul><li><strong>When:</strong> ${esc(when)}</li><li><strong>Where:</strong> ${esc([e.venue, e.city, e.province !== 'Online' ? e.province : ''].filter(Boolean).join(', '))}${e.online ? ' (online option)' : ''}</li><li><strong>Organizer:</strong> ${esc(e.organizer)}</li><li><strong>Cost:</strong> ${esc(e.cost)}</li></ul>`,
    `<p><a href="${esc(e.url)}" rel="nofollow noopener">Official event page</a></p>`,
  ].join('\n');
}

export async function runEvents({ log = () => {}, searches = 8 } = {}) {
  const prompt = `Today is ${today()}. Find AI events in Canada (or online from Canadian organizers) taking place between ${today()} and ${addDays(120)}. Aim for 10 to 20 events.`;
  const { data, urls } = await researchJSON({ system: SYSTEM, prompt, schema: Found, maxSearches: searches, effort: 'medium', feature: 'events' });
  if (!data) throw new Error('no event list returned');

  const existing = await existingSlugs('events');
  const report = { found: data.events.length, published: [], rejected: [] };
  for (const e of data.events) {
    const reject = (why) => { report.rejected.push(`${e.name}: ${why}`); log(`reject: ${e.name} (${why})`); };
    if (!e.ai_is_main_topic) { reject('AI is not the main topic'); continue; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.start) || !/^\d{4}-\d{2}-\d{2}$/.test(e.end)) { reject('bad date'); continue; }
    if (e.end < today() || e.start > addDays(150)) { reject('outside date window'); continue; }
    if (!/^https:\/\//.test(e.url) || !fromResults(e.url, urls)) { reject('link not from search results'); continue; }
    const slug = slugify(`${e.name} ${e.start}`);
    if (existing.has(slug)) continue;
    const mentions = await pageMentions(e.url, e.name);
    if (mentions === false) { reject('event page does not mention the event'); continue; }
    await createContent('events', {
      title: e.name, slug, excerpt: e.description, html: eventHtml(e), status: 'publish', tags: [e.audience],
      meta: { start: e.start, end: e.end, city: e.city, province: e.province, venue: e.venue, online: e.online, organizer: e.organizer, url: e.url, cost: e.cost, audience: e.audience, pageChecked: mentions === true },
    });
    existing.add(slug);
    report.published.push(e.name);
    log(`published: ${e.start} ${e.name} (${e.city})`);
  }
  return report;
}

// Upcoming events (not yet ended), soonest first.
export async function upcomingEvents(limit = 100) {
  const all = await listContent('events', { limit: 100 });
  return all.filter((e) => (e.meta.end || e.meta.start) >= today()).sort((a, b) => a.meta.start.localeCompare(b.meta.start)).slice(0, limit);
}
