// Weekly: find and publish upcoming Canadian AI events.
//   curl -s -H "Authorization: Bearer $CRON_SECRET" https://aiface.ca/api/cron/events
// Answers at once (202) and does the work after the response (it takes longer than the proxy's 60 s);
// results go to the Node.js runtime log as [events] lines.
import { after } from 'next/server';
import { revalidatePath } from 'next/cache';
import { cronAuthorized } from '@/lib/cronAuth';
import { runEvents } from '@/lib/events';
import { pingIndexNow } from '@/lib/indexnow';
import { saveUsage } from '@/lib/usage';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(request) {
  if (!cronAuthorized(request)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  after(async () => {
    try {
      const report = await runEvents({ log: (m) => console.log(`[events] ${m}`) });
      if (report.published.length) {
        ['/', '/events', '/sitemap.xml'].forEach((p) => revalidatePath(p));
        await pingIndexNow(['/events']);
      }
      console.log(`[events] done: found ${report.found}, published ${report.published.length}, rejected ${report.rejected.length}`);
    } catch (e) {
      console.error('[events] failed', e);
    } finally {
      await saveUsage();
    }
  });
  return Response.json({ status: 'started' }, { status: 202 });
}
