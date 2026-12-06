// Called on a schedule (Hostinger cron job) to fetch and publish news:
//   curl -s -H "Authorization: Bearer $CRON_SECRET" https://aiface.ca/api/cron/ingest
// The secret goes in a header, not the URL, so it never lands in access logs.
import { timingSafeEqual } from 'node:crypto';
import { runIngest } from '@/lib/ingest';
import { pingIndexNow } from '@/lib/indexnow';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

let running = false;

export async function GET(request) {
  const got = Buffer.from((request.headers.get('authorization') || '').replace(/^Bearer /, ''));
  const want = Buffer.from(process.env.CRON_SECRET || '');
  if (!want.length || got.length !== want.length || !timingSafeEqual(got, want)) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (running) return Response.json({ error: 'already running' }, { status: 409 });
  running = true;
  try {
    const report = await runIngest({ log: (m) => console.log(`[ingest] ${m}`) });
    if (report.published.length) {
      ['/', '/news', '/canada', '/sitemap.xml', '/news-sitemap.xml', '/feed.xml'].forEach((p) => revalidatePath(p));
      await pingIndexNow(['/', '/news', ...report.slugs.map((s) => `/news/${s}`)]);
    }
    return Response.json(report);
  } catch (e) {
    console.error('[ingest] failed', e);
    return Response.json({ error: e.message }, { status: 500 });
  } finally {
    running = false;
  }
}
