// Called on a schedule (Hostinger cron job) to fetch and publish news:
//   curl -s "https://aiface.ca/api/cron/ingest?key=$CRON_SECRET"
import { runIngest } from '@/lib/ingest';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

let running = false;

export async function GET(request) {
  const key = new URL(request.url).searchParams.get('key');
  if (!process.env.CRON_SECRET || key !== process.env.CRON_SECRET) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (running) return Response.json({ error: 'already running' }, { status: 409 });
  running = true;
  try {
    const report = await runIngest({ log: (m) => console.log(`[ingest] ${m}`) });
    if (report.published.length) { revalidatePath('/'); revalidatePath('/news'); }
    return Response.json(report);
  } catch (e) {
    console.error('[ingest] failed', e);
    return Response.json({ error: e.message }, { status: 500 });
  } finally {
    running = false;
  }
}
