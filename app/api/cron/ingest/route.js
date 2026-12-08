// Called once a day (Hostinger cron job, 7 am Eastern) to fetch and publish news:
//   curl -s -H "Authorization: Bearer $CRON_SECRET" https://aiface.ca/api/cron/ingest
// The secret goes in a header, not the URL, so it never lands in access logs.
// The run takes a few minutes, longer than the hosting proxy waits (60 s), so this answers at once
// (202) and does the work after the response; results go to the Node.js runtime log as [ingest] lines.
import { after } from 'next/server';
import { revalidatePath } from 'next/cache';
import { cronAuthorized } from '@/lib/cronAuth';
import { runIngest } from '@/lib/ingest';
import { pingIndexNow } from '@/lib/indexnow';
import { saveUsage } from '@/lib/usage';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

let running = false;

export async function GET(request) {
  if (!cronAuthorized(request)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  if (running) return Response.json({ error: 'already running' }, { status: 409 });
  running = true;
  after(async () => {
    const log = (m) => console.log(`[ingest] ${m}`);
    try {
      const report = await runIngest({ log });
      if (report.published.length) {
        ['/', '/news', '/canada', '/sitemap.xml', '/news-sitemap.xml', '/feed.xml'].forEach((p) => revalidatePath(p));
        await pingIndexNow(['/', '/news', ...report.slugs.map((s) => `/news/${s}`)]);
      }
      log(`done: screened ${report.screened}, reviewed ${report.reviewed}, published ${report.published.length}, failed ${report.failed}`);
    } catch (e) {
      console.error('[ingest] failed', e);
    } finally {
      await saveUsage();
      running = false;
    }
  });
  return Response.json({ status: 'started' }, { status: 202 });
}
