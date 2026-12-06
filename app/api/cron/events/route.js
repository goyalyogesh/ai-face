// Weekly: find and publish upcoming Canadian AI events.
//   curl -s -H "Authorization: Bearer $CRON_SECRET" https://aiface.ca/api/cron/events
import { revalidatePath } from 'next/cache';
import { cronAuthorized } from '@/lib/cronAuth';
import { runEvents } from '@/lib/events';
import { pingIndexNow } from '@/lib/indexnow';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(request) {
  if (!cronAuthorized(request)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const report = await runEvents({ log: (m) => console.log(`[events] ${m}`) });
    if (report.published.length) {
      ['/', '/events', '/sitemap.xml'].forEach((p) => revalidatePath(p));
      await pingIndexNow(['/events']);
    }
    return Response.json(report);
  } catch (e) {
    console.error('[events] failed', e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}
