// Content helpers, run locally with the live WordPress credentials in .env.local:
//   npm run content -- guides ["topic" ...]   draft Learn guides (default: starter topics)
//   npm run content -- guides "topic" --facts file.txt   same, allowed to state the checked facts in the file
//   npm run content -- tools ["Tool name" ...] research and draft tool entries (default: starter list)
//   npm run content -- factcheck "claim"       draft a fact-check article
//   npm run content -- events                  find and publish upcoming events now
import { draftGuides, STARTER_TOPICS } from '../lib/learn.js';
import { draftTools, STARTER_TOOLS } from '../lib/tools.js';
import { draftFactCheck } from '../lib/factcheck.js';
import { runEvents } from '../lib/events.js';

const [cmd, ...args] = process.argv.slice(2);
const log = (m) => console.log(m);
if (cmd === 'guides') {
  const fi = args.indexOf('--facts');
  let facts = '';
  if (fi !== -1) {
    const { readFileSync } = await import('node:fs');
    facts = readFileSync(args[fi + 1], 'utf8').trim();
    args.splice(fi, 2);
  }
  console.log(await draftGuides(args.length ? args : STARTER_TOPICS, log, facts));
}
else if (cmd === 'tools') console.log(await draftTools(args.length ? args : STARTER_TOOLS, log));
else if (cmd === 'factcheck' && args[0]) console.log(await draftFactCheck(args.join(' ')));
else if (cmd === 'subscribers') {
  const { listSubscribers } = await import('../lib/subscribers.js');
  const rows = await listSubscribers();
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  console.log(['email', 'status', 'consent_at', 'source', 'consent_text'].join(','));
  rows.forEach((r) => console.log([r.email, r.status, r.consentAt, r.source, r.consent].map(q).join(',')));
}
else if (cmd === 'events') console.log(JSON.stringify(await runEvents({ log }), null, 2));
else if (cmd === 'usage') {
  const { readUsage } = await import('../lib/usage.js');
  const log = await readUsage();
  const days = Object.keys(log).sort().slice(-(Number(args[0]) || 14));
  if (!days.length) console.log('No usage recorded yet.');
  let total = 0;
  for (const d of days) {
    const f = log[d];
    const sum = Object.values(f).reduce((a, u) => a + u.cost, 0);
    total += sum;
    console.log(`${d}  US$${sum.toFixed(2)}  ` + Object.entries(f).map(([k, u]) => `${k}: ${u.calls} calls $${u.cost.toFixed(2)}`).join(' | '));
  }
  if (days.length) console.log(`Total for ${days.length} days: US$${total.toFixed(2)} (estimate from list prices)`);
}
else console.log('usage: npm run content -- guides|tools|factcheck "claim"|events|subscribers|usage [days]');

// Record what this run cost in the daily usage log.
await (await import('../lib/usage.js')).saveUsage();
