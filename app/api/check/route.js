// Public "Check a claim" endpoint. Each check costs a Claude call with web search, so it is limited:
// per visitor (FACTCHECK_PER_HOUR, default 5) and per day for the whole site (FACTCHECK_DAILY_LIMIT, default 100).
// Repeated claims are answered from a 24-hour cache.
import { checkClaim } from '@/lib/factcheck';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

const PER_HOUR = Number(process.env.FACTCHECK_PER_HOUR || 5);
const PER_DAY = Number(process.env.FACTCHECK_DAILY_LIMIT || 100);
const hits = new Map(); // ip -> [timestamps]
const cache = new Map(); // normalized claim -> { at, result }
let day = { date: '', count: 0 };

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function ipOf(request) {
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (body.website) return Response.json({ error: 'Invalid request.' }, { status: 400 }); // honeypot field
  const claim = String(body.claim || '').replace(/\s+/g, ' ').trim();
  if (claim.length < 10 || claim.length > 300) return Response.json({ error: 'Please enter a claim between 10 and 300 characters.' }, { status: 400 });

  const key = norm(claim);
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < 86400e3) return Response.json({ ...cached.result, cached: true });

  const ip = ipOf(request);
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  if (recent.length >= PER_HOUR) return Response.json({ error: 'You have reached the limit of checks for this hour. Please try again later.' }, { status: 429 });
  const today = new Date().toISOString().slice(0, 10);
  if (day.date !== today) day = { date: today, count: 0 };
  if (day.count >= PER_DAY) return Response.json({ error: 'The fact-checker has reached its daily limit. Please try again tomorrow.' }, { status: 429 });
  recent.push(now); hits.set(ip, recent); day.count++;
  if (hits.size > 5000) hits.clear();

  try {
    const r = await checkClaim(claim);
    if (!r) return Response.json({ error: 'We could not check this claim. Please try rephrasing it.' }, { status: 502 });
    const result = r.about_ai
      ? { claim, verdict: r.verdict, label: r.label, headline: r.headline, explanation: r.explanation, sources: r.sources, checkable: r.checkable, checkedAt: r.checkedAt }
      : { claim, notAi: true };
    cache.set(key, { at: now, result });
    if (cache.size > 1000) cache.delete(cache.keys().next().value);
    return Response.json(result);
  } catch (e) {
    console.error('[check] failed', e.message);
    return Response.json({ error: 'Something went wrong while checking. Please try again in a few minutes.' }, { status: 500 });
  }
}
