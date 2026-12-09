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
| `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | human check on `/fact-check` (Cloudflare Turnstile) | from Cloudflare dashboard > Turnstile; when both set, `/api/check` rejects requests without a valid token |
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

### Publishing

A push to `main` on GitHub publishes. Hostinger is linked to `goyalyogesh/ai-face` (branch `main`, set up 9 December 2026) and builds and deploys aiface.ca on every push, using the build settings stored for the site (nodejs, appType `next`, Node 22, npm, buildScript `build`, outputDirectory `.next`). Environment variables stay in hPanel.

So: run `npm run build` locally first, and only push to `main` what is ready to go live. After a push, poll the Hostinger MCP tool `hosting_get-deployment` (domain `aiface.ca`) until the build is completed, then check the live pages. A failed build leaves the previous version live; the failure comes back with its logs.

To deploy without pushing (rare), `hosting_deploy` with a local folder still works; the next push replaces it.

### Live setup (Hostinger account u178721135, order 1010489094)

- WordPress at `https://aiface.ca/cms` (admin user `thegoyalyogesh`); application password named `aiface-ingest` is used by the pipeline. Revoke or replace it in WordPress under Users → Profile → Application Passwords.
- Node.js environment variables are set in Hostinger (full replace via `hosting_nodejs_replace-environment-variables`; values are masked on read).
- Cron job `15 */3 * * *` calls the ingest endpoint with the Bearer secret. Last output: `hosting_cron-jobs_output`.

## 5. Where to change things

| What | Where |
|---|---|
| Name, tagline, nav, "coming soon" list | `lib/site.js` |
| News sources | `lib/sources.js` |
| Claude instructions and publish rule | `lib/summarize.js` |
| AI keyword filter, limits | `lib/ingest.js` |
| Styles | `app/globals.css` |

## 6. SEO

- Settings in `lib/site.js`: `GA_ID` (Google Analytics 4, empty = off), `GOOGLE_VERIFICATION` (Search Console HTML tag; not needed with DNS verification), `CONTACT_EMAIL`, `INDEXNOW_KEY` (matches `public/<key>.txt`).
- Every page uses `pageMeta()` for title, description, canonical, Open Graph and X tags.
- Share images are generated: `app/opengraph-image.js` (site) and `app/news/[slug]/opengraph-image.js` (each story).
- Structured data: Organization + WebSite (layout), NewsArticle + BreadcrumbList (story pages).
- `/sitemap.xml` (all pages), `/news-sitemap.xml` (Google News, last 2 days), `/feed.xml` (RSS), `robots.txt` lists both sitemaps.
- After each ingest run with new stories, the cron route refreshes cached pages and pings IndexNow (Bing and others).
- Analytics uses Google Consent Mode v2: denied by default, granted only when the visitor clicks Accept. Keep `/privacy` in step with any tracking change.

## 7. Rules agreed with the owner

- Canadian focus; plain language; Canadian spelling.
- Summaries in our own words with a link to the source; never republish articles.
- Label AI assistance (footer, story pages, About).
- Fact-checks about real people or companies are never auto-published.
- Show a local preview before large changes go live.

## 8. History

- 6 December 2026: project started; phase 1 built (site, pipeline, 7-day backfill of 17 stories). Launched on Hostinger the same day: headless WordPress at /cms, Next.js app, environment variables, 3-hourly cron job. Then an SEO pass: share images, structured data, /canada page, news sitemap, RSS, IndexNow, privacy policy, consent-based analytics. GA4 (G-MNVBTGCZ80) enabled.

## 8b. Sections (added 6 December 2026)

| Section | Code | How content arrives | Published |
|---|---|---|---|
| Learn `/learn` | `lib/learn.js` | `npm run content -- guides ["topic"]` (Claude writes) | Draft: owner publishes in WordPress |
| Tools `/tools` | `lib/tools.js` | `npm run content -- tools ["Name"]` (Claude + web search, grounded sources only) | Draft: owner publishes |
| Events `/events` | `lib/events.js` | Weekly cron `GET /api/cron/events` (Bearer CRON_SECRET), or `npm run content -- events` | Automatic, after checks (AI main topic, date window, URL from search results, page mentions event) |
| Fact-check `/fact-check` | `lib/factcheck.js` | Public tool `POST /api/check` (instant, not stored). Articles: `npm run content -- factcheck "claim"` | Tool: instant. Articles: draft, owner publishes |

- All sections are WordPress posts in categories Learn / Events / Tools / Fact-check (`lib/content.js`); structured data lives in a `<div class="aiface-meta" data-json>` block.
- `/api/check` uses Claude Haiku 5.5 (`CLAUDE_FAST_MODEL`), at most 3 searches: about US$0.02–0.04 per check (mostly the US$0.01-per-search fee). Drafted fact-check articles still use Opus. Limits: `FACTCHECK_PER_HOUR` (default 5 per IP), `FACTCHECK_DAILY_LIMIT` (default 100 site-wide), 24-hour cache, honeypot, Cloudflare Turnstile human check (when keys are set; fails closed if Cloudflare cannot verify). In-memory, so it resets on restart.
- To publish a draft: WordPress admin → Posts → Drafts → open → Publish. Pages refresh within 5 minutes.

## 9. Open items

- Rotate the Anthropic API key (it was shared in a chat) and update `.env.local` and the Hostinger environment variables.
- Google Search Console: verified by DNS TXT record (added 6 December 2026; do not remove). Submit `/sitemap.xml` and `/news-sitemap.xml`.
- Review and publish the Learn guides, Tools entries in WordPress drafts.
- Phase 3: weekly digest / newsletter.

## 8c. Funding readiness (newsletter, donations, sponsors, grants)

- **Newsletter signup**: `components/NewsletterForm.js` -> `POST /api/subscribe` -> `lib/subscribers.js`. Each subscriber is a PRIVATE WordPress post in category "Subscribers" with a CASL consent record (email, consent wording, timestamp, source page). Honeypot + 5/hour per IP. Nothing is emailed yet. Export CSV for an email service: `npm run content -- subscribers`. Forms on home, every news story, `/newsletter`, `/support`.
- **Donations**: set `DONATE_URL` env var (Stripe Payment Link / PayPal / Ko-fi) and rebuild; the Donate button on `/support` appears automatically.
- **Sponsors**: add to `SPONSORS` in `lib/site.js`. `components/SponsorNote.js` shows a labelled "Supported by" credit (rel="sponsored") ONLY in `SPONSOR_SECTIONS` (learn, events, newsletter). Never Tools, Fact-check or news (independence policy on `/support#independence`).
- **Funders**: add to `FUNDERS` in `lib/site.js`; listed publicly on `/support#funders`. Update the About page "Funding and independence" text when the first funder joins.
- **Grant-readiness pages**: `/support` (ways to help, sponsorship, independence policy, funders), `/standards` (editorial standards + corrections policy), live "By the numbers" stats (`lib/stats.js`) on `/about` and `/support`.
- **Corrections on news stories**: add `<p class="correction">Correction, 8 Dec 2026: …</p>` to the post body in WordPress; it shows on the story page. Learn/Tools/Fact-check bodies: just add the paragraph with the same class.

## 8d. Cost controls (news pipeline and usage log)

- **News runs once a day** at 7 am Eastern (Hostinger cron `0 12 * * *` UTC, i.e. 7 am EST / 8 am EDT).
- **Two-step review** (`lib/summarize.js`): Haiku screens every candidate (`screenStory`, ~US$0.0003 each, up to `INGEST_MAX_SCREEN`=80); only stories passing `passesScreen` get the Opus review + summary (`reviewStory`, ~US$0.017 each, up to `INGEST_MAX_PER_RUN`=20). Opus still makes the final publish decision (`shouldPublish`).
- **Cron routes answer at once (202)** and work in `after()`, since runs take longer than the 60 s proxy limit. Results: Hostinger Node.js runtime log, `[ingest]` / `[events]` lines.
- **Usage log**: every Claude call is metered per feature in `lib/claude.js`; `lib/usage.js` saves daily totals (calls, tokens, searches, estimated US$) to a private WP page. Read with `npm run content -- usage [days]`. Features: news-screen, news-write, fact-check, fact-check-article, events, learn, tools.

## 8e. Growth plan (agreed 8 December 2026)

Goal: be the trusted plain-language AI site for Canadians, not another general AI news feed. Priorities, in order:

1. One Canadian explainer a month (calendar below). Claude drafts with `npm run content -- guides "topic"`; the owner checks facts, adds local detail, then publishes. Roughly 1 to 2 hours a month.
2. Make the newsletter real: choose Buttondown or MailerLite (free tier), then send a weekly digest built automatically from that week's stories.
3. Pick one main audience: families and seniors (recommended), small business, or students. Not decided yet.
4. Promote the fact-checker to libraries and local media as a public service, to earn links.

Targets for 6 to 12 months: a few thousand visitors a month and a few hundred subscribers, then apply for small grants and approach a first sponsor.

### Explainer calendar 2027

Topics are tied to the season, when people search for them. They avoid repeating the 8 existing Learn guides (what is AI, chatbot privacy, scams/deepfakes, small business, prompts, jobs, kids/teens, glossary). Recheck facts marked "verify" before drafting.

| Month | Explainer | Why then |
|---|---|---|
| Jan | Ontario job ads must now say if AI screens you: what it means for job seekers, and how to apply when software reads your résumé (in force since 1 January 2026, employers with 25+ staff) | New-year job hunting |
| Feb | AI tax scams: how to tell the real CRA from a fake call, text or website | Tax season opens |
| Mar | A family plan against AI voice-clone "emergency" calls: safe words, call-back rules, where to report (CAFC 1-888-495-8501) | Fraud Prevention Month |
| Apr | Does Canada have AI laws? What actually protects you (no federal AI act; Bills C-34 and C-36, privacy law, provincial rules; verify status) | Tax season over; evergreen and update yearly |
| May | Your privacy rights and AI: how to ask a company what it did with your data, and how to opt out of AI training | Privacy is a constant search topic |
| Jun | Made in Canada AI: Cohere, Mila, Vector and others, and what Canada actually builds | National AI strategy anniversary; Canada Day lead-in |
| Jul | How well does AI handle French and bilingual life in Canada? | Summer, lighter topic; good for Quebec readers |
| Aug | AI rules at Canadian schools and universities: what students can and cannot use (verify current policies) | Back to school |
| Sep | Free and low-cost AI tools for Canadian students, and what they do with your data | First weeks of term |
| Oct | AI note-takers at your doctor's office: what they do, and can you say no? (verify provincial programs) | Before flu-season appointments |
| Nov | Holiday shopping: fake AI-made stores, reviews and deals, and how to check before you buy | Black Friday; Cyber Centre warns every year |
| Dec | AI in Canada this year: what changed for everyday Canadians | Year-end; reuses the news archive; good newsletter issue |

Search demand is a judgement, not measured. Once Search Console has a few months of data, check which queries bring people in and reorder the calendar.

### Checkpoint: June 2027

The site is a 6-month experiment (agreed 8 December 2026). Running cost then: about US$10–15 a month in API credits plus hosting, and 2–3 hours a week. In June 2027, check GA4, Search Console, subscribers (`npm run content -- subscribers`) and cost (`npm run content -- usage 30`), then decide:

| Result by June 2027 | Decision |
|---|---|
| 2,000+ visitors a month, or 200+ subscribers, or a grant or sponsor conversation started | Keep going and invest more |
| Some growth, but below that | Autopilot: automatic news and events only, no monthly explainers (about $10 a month, no owner time) |
| Almost no visitors | Shut down, or keep only as a portfolio piece |
