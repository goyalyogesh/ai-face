# Agent guide: aiface.ca

Read this before changing anything. **Never commit passwords, API keys or tokens.** Secrets live in `.env.local` (local) and Hostinger environment variables (live).

## 1. What the site is

AI Face: "AI, explained for Canadians". A free, non-commercial educational site with plain-language AI news, focused on Canada. The owner has about 2 to 3 hours a week, so content is published automatically, with review steps where errors would be costly.

Roadmap:
1. **Site + automated news feed** (built)
2. Events + weekly digest / newsletter
3. Tools directory (AI drafts, owner approves in WordPress)
4. Fact-checker: interactive "check a claim" tool + reviewed fact-check articles

## 2. Architecture

```
aiface.ca (Hostinger)
  |-- /                 Next.js 16 app (App Router, React 19, Node 22)
  |-- /api/cron/ingest  news pipeline, called by a Hostinger cron job with header "Authorization: Bearer CRON_SECRET"
  |-- /cms              WordPress, headless: stores news posts; later, drafts to approve
```

News pipeline (`lib/ingest.js`):
1. Read RSS/Atom feeds listed in `lib/sources.js` (`lib/feeds.js`).
2. Drop stories older than 48 h, already processed, or (for general Canadian outlets) not mentioning AI.
3. Canadian stories first; at most 15 per run.
4. Fetch the article page text (input only, never published) and ask Claude (`lib/summarize.js`) for: is it AI news, enough info, importance 1-5, Canadian relevance 0-3, repeat of a recent story, headline, summary, why it matters, topics.
5. Publish if AI news, enough info, not a repeat, and importance >= 3 (or >= 2 with Canadian relevance >= 2).
6. Record processed URLs so they are not reviewed twice.

Storage (`lib/store.js`): WordPress when `WP_URL` is set, otherwise JSON files in `data/` (local development).
In WordPress, each story is a post in category **News** (plus **Canada** when relevant), topics are tags, and processed URLs are kept as JSON in a private page `aiface-seen-urls`.

## 3. Environment variables

| Name | Needed for | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | ingest | Claude API key |
| `CLAUDE_MODEL` | optional | default `claude-opus-5-5` |
| `WP_URL` | live | `https://aiface.ca/cms` |
| `WP_USER`, `WP_APP_PASSWORD` | ingest writes | WordPress application password, not the login password |
| `CRON_SECRET` | cron endpoint | long random string |
| `INGEST_MAX_AGE_HOURS`, `INGEST_MAX_PER_RUN` | optional | defaults 48 and 15 |

## 4. Working on it

```bash
npm install
npm run ingest -- --preview   # no Claude calls, raw feed text into data/ (local only)
npm run ingest                # real run, uses .env.local
npm run dev
npm run build                 # must pass before publishing
```

One-time backfill: `INGEST_MAX_AGE_HOURS=168 INGEST_MAX_PER_RUN=40 npm run ingest`.

## 5. Where to change things

| What | Where |
|---|---|
| Name, tagline, nav, "coming soon" list | `lib/site.js` |
| News sources | `lib/sources.js` |
| Claude instructions and publish rule | `lib/summarize.js` |
| AI keyword filter, limits | `lib/ingest.js` |
| Styles | `app/globals.css` |

## 6. Rules agreed with the owner

- Canadian focus; plain language; Canadian spelling.
- Summaries in our own words with a link to the source; never republish articles.
- Label AI assistance (footer, story pages, About).
- Fact-checks about real people or companies are never auto-published.
- Show a local preview before large changes go live.

## 7. History

- 6 December 2026: project started; phase 1 built (site, pipeline, local backfill of 17 stories). Not yet deployed.
