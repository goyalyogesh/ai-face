// The news pipeline: read feeds -> drop old, duplicate and off-topic stories -> cheap Haiku screen
// -> full review and summary (main model) for stories that pass -> publish. Runs once a day.
// Runs from the cron endpoint (app/api/cron/ingest/route.js) or `npm run ingest`.
import { SOURCES } from './sources.js';
import { fetchAll, fetchArticleText } from './feeds.js';
import { screenStory, passesScreen, reviewStory, shouldPublish } from './summarize.js';
import { store, urlHash, makeSlug } from './store.js';

const MAX_AGE_HOURS = Number(process.env.INGEST_MAX_AGE_HOURS || 48);
// Stories screened per run (cheap), and full reviews per run (main model).
const MAX_SCREEN = Number(process.env.INGEST_MAX_SCREEN || 80);
const MAX_PER_RUN = Number(process.env.INGEST_MAX_PER_RUN || 20);

// Runs fn over items with at most `n` running at once.
async function pool(items, n, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); }
  }));
  return out;
}

// General Canadian outlets carry all kinds of news; only AI-looking stories go to Claude.
const AI_WORDS = /\b(A\.?I\.?|artificial intelligence|machine learning|deep learning|LLMs?|chatbots?|ChatGPT|OpenAI|Anthropic|Claude|Gemini|Copilot|Cohere|Mila|Vector Institute|Amii|generative|deepfakes?|neural|algorithm(s|ic)?|automation|robot(s|ics)?|data cent(re|er)s?|GPU|Nvidia|AIDA)\b/i;

function preview(item) {
  const sentences = item.excerpt.match(/[^.!?]+[.!?]+/g) || [item.excerpt];
  return {
    is_ai_news: true, enough_info: true, same_story_as_recent: false, importance: 3, canadian_relevance: item.canadian ? 3 : 0,
    headline: item.title, summary: sentences.slice(0, 2).join(' ').trim() || item.title,
    why_it_matters: 'Preview only: Claude writes this part once an API key is set.', topics: ['Preview'],
  };
}

export async function runIngest({ previewMode = false, log = () => {} } = {}) {
  const db = store();
  if (previewMode && process.env.WP_URL) throw new Error('Preview mode only writes to local files. Unset WP_URL.');

  const { items, errors } = await fetchAll(SOURCES);
  errors.forEach((e) => log(`feed error: ${e}`));

  const cutoff = Date.now() - MAX_AGE_HOURS * 3600e3;
  const seen = await db.seen();
  const batch = new Map();
  for (const it of items) {
    const h = urlHash(it.url);
    if (seen.has(h) || batch.has(h)) continue;
    if (new Date(it.publishedAt).getTime() < cutoff) continue;
    if (it.canadian && !AI_WORDS.test(`${it.title} ${it.excerpt}`)) continue;
    batch.set(h, it);
  }

  // Canadian stories first, then newest.
  const queue = [...batch.entries()]
    .sort(([, a], [, b]) => (b.canadian - a.canadian) || b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, MAX_SCREEN);
  log(`${items.length} stories read, ${batch.size} new candidates, screening ${queue.length}`);

  const report = { read: items.length, candidates: batch.size, screened: 0, reviewed: 0, published: [], slugs: [], skipped: 0, failed: 0, feedErrors: errors };
  const done = [];
  const recent = (await db.list({ limit: 40 })).map((i) => i.title);

  // Step 1: fetch each article and screen it with the cheap model, a few at a time.
  const screened = await pool(queue, 6, async ([hash, it]) => {
    try {
      const story = { ...it, text: await fetchArticleText(it.url) };
      const s = previewMode ? preview(it) : await screenStory(story, recent);
      report.screened++;
      if (!passesScreen(s)) {
        done.push(hash);
        report.skipped++;
        log(`screened out: ${it.title}` + (s ? ` (ai=${s.is_ai_news} info=${s.enough_info} importance=${s.importance} canada=${s.canadian_relevance} repeat=${s.same_story_as_recent})` : ' (declined)'));
        return null;
      }
      return { hash, story, score: s.importance + (s.canadian_relevance >= 2 ? 1 : 0) };
    } catch (e) {
      report.failed++; // not marked as seen, so it is retried next run
      log(`error screening "${it.title}": ${e.message}`);
      return null;
    }
  });

  // Step 2: full review and summary, best stories first, one at a time (so repeats within the run are caught).
  const shortlist = screened.filter(Boolean).sort((a, b) => b.score - a.score).slice(0, MAX_PER_RUN);
  log(`${shortlist.length} passed the screen`);
  for (const { hash, story: it } of shortlist) {
    try {
      const r = previewMode ? preview(it) : await reviewStory(it, recent);
      report.reviewed++;
      done.push(hash);
      if (!r || !shouldPublish(r)) {
        report.skipped++;
        log(`skip: ${it.title}` + (r ? ` (ai=${r.is_ai_news} info=${r.enough_info} importance=${r.importance} canada=${r.canadian_relevance} repeat=${r.same_story_as_recent})` : " (declined)"));
        continue;
      }
      const item = {
        slug: makeSlug(r.headline, it.url),
        title: r.headline, summary: r.summary, why: r.why_it_matters, topics: r.topics.slice(0, 3),
        canadian: r.canadian_relevance >= 2, importance: r.importance,
        source: { name: it.source, url: it.url },
        sourcePublishedAt: it.publishedAt, date: new Date().toISOString(),
      };
      await db.add(item);
      recent.unshift(item.title);
      report.published.push(item.title);
      report.slugs.push(item.slug);
      log(`published: ${item.title}`);
    } catch (e) {
      // Not marked as seen, so the story is retried on the next run.
      report.failed++;
      log(`error on "${it.title}": ${e.message}`);
    }
  }
  if (done.length) await db.markSeen(done);
  return report;
}
