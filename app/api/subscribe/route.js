// Newsletter signup. Stores the email with a consent record (see lib/subscribers.js).
// Protected by a honeypot field and a per-visitor limit.
import { addSubscriber, validEmail } from '@/lib/subscribers';

export const dynamic = 'force-dynamic';

const hits = new Map(); // ip -> [timestamps]

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (body.website) return Response.json({ ok: true }); // honeypot: pretend it worked
  const email = String(body.email || '').trim();
  if (!validEmail(email)) return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (body.consent !== true) return Response.json({ error: 'Please tick the box to agree to receive the email.' }, { status: 400 });

  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  if (recent.length >= 5) return Response.json({ error: 'Too many sign-ups from this connection. Please try again later.' }, { status: 429 });
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();

  try {
    await addSubscriber(email, body.source);
    return Response.json({ ok: true });
  } catch (e) {
    console.error('[subscribe] failed', e.message);
    return Response.json({ error: 'Something went wrong. Please try again later.' }, { status: 500 });
  }
}
