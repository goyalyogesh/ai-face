// The news pipeline: read feeds -> drop old, duplicate and off-topic stories -> Claude review -> publish.
// Runs from the cron endpoint (app/api/cron/ingest/route.js) or `npm run ingest`.
import { SOURCES } from './sources.js';
import { fetchAll, fetchArticleText } from './feeds.js';
import { reviewStory, shouldPublish } from './summarize.js';
import { store, urlHash, makeSlug } from './store.js';

const MAX_AGE_HOURS = Number(process.env.INGEST_MAX_AGE_HOURS || 48);
const MAX_PER_RUN = Number(process.env.INGEST_MAX_PER_RUN || 15);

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
    .slice(0, MAX_PER_RUN);
  log(`${items.length} stories read, ${batch.size} new candidates, reviewing ${queue.length}`);

  const report = { read: items.length, candidates: batch.size, reviewed: 0, published: [], slugs: [], skipped: 0, failed: 0, feedErrors: errors };
  const done = [];
  const recent = (await db.list({ limit: 40 })).map((i) => i.title);
  for (const [hash, it] of queue) {
    try {
      const r = previewMode ? preview(it) : await reviewStory({ ...it, text: await fetchArticleText(it.url) }, recent);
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
