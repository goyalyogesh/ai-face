// Tools directory: Claude researches a tool on the web (pricing, privacy, data use) and the entry is saved
// as a WordPress DRAFT with its sources, for the owner to check and publish.
import { z } from 'zod';
import { researchJSON, fromResults } from './claude.js';
import { esc } from './store.js';
import { createContent, existingSlugs, slugify } from './content.js';

export const CATEGORIES = ['Chatbots', 'Writing', 'Images & design', 'Audio & video', 'Productivity', 'Search & research', 'Translation', 'Business'];

export const STARTER_TOOLS = [
  'ChatGPT', 'Claude', 'Google Gemini', 'Microsoft Copilot', 'Perplexity', 'Meta AI',
  'Grammarly', 'Canva Magic Studio', 'Otter.ai', 'DeepL', 'Notion AI', 'Cohere',
];

const Tool = z.object({
  found: z.boolean().describe('False if you could not find reliable, current information about this tool.'),
  name: z.string(),
  website: z.string().describe('Official website URL.'),
  maker: z.string().describe('Company that makes it, and its home country.'),
  canadian_company: z.boolean().describe('True only if the maker is headquartered in Canada.'),
  category: z.enum(CATEGORIES),
  summary: z.string().describe('One or two plain sentences: what it is and who it suits. At most 250 characters.'),
  what_it_does: z.array(z.string()).describe('3 to 5 main things it can do.'),
  good_for: z.array(z.string()).describe('2 to 4 kinds of people or tasks it suits.'),
  watch_out_for: z.array(z.string()).describe('2 to 4 limits or cautions.'),
  free_option: z.boolean(),
  pricing: z.string().describe('Short pricing summary as found, e.g. "Free plan; paid plans from about US$20/month". Say "Not clearly published" if unknown.'),
  privacy: z.object({
    training: z.string().describe('Whether user content may be used to train AI models, as the provider states it.'),
    opt_out: z.string().describe('How to limit data use or opt out, if the provider offers it; otherwise say it is not clearly offered.'),
    data_location: z.string().describe('Where data is stored or processed, if stated; otherwise "Not clearly stated".'),
    canadian_notes: z.string().describe('One or two sentences of plain advice for people in Canada (e.g. data stored outside Canada, avoid sharing personal or client information, check workplace rules).'),
  }),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe('Pages you used: official pricing, privacy policy, help pages.'),
});

const SYSTEM = `You research AI tools for AI Face (aiface.ca), a non-profit site that explains AI to people in Canada in plain language.
Search the web for the tool's official pages (product page, pricing, privacy policy, data-use or help pages) and describe it accurately.

Rules:
- Use only what your search results support. If something is not clearly stated, say so. Never guess prices or policies.
- Prefer the provider's own pages; use reputable news only to fill gaps.
- Plain words and Canadian spelling. Neutral: no promotion, no ranking.
- List in "sources" only pages that appeared in your search results.`;

const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

function toolHtml(t, sources) {
  return [
    `<p>${esc(t.summary)}</p>`,
    `<h2>What it does</h2>${list(t.what_it_does)}`,
    `<h2>Good for</h2>${list(t.good_for)}`,
    `<h2>Watch out for</h2>${list(t.watch_out_for)}`,
    `<h2>Price</h2><p>${esc(t.pricing)}</p>`,
    `<h2>Privacy and your data</h2><ul><li><strong>Training on your content:</strong> ${esc(t.privacy.training)}</li><li><strong>How to limit it:</strong> ${esc(t.privacy.opt_out)}</li><li><strong>Where data is kept:</strong> ${esc(t.privacy.data_location)}</li></ul>`,
    `<h2>Notes for Canadians</h2><p>${esc(t.privacy.canadian_notes)}</p>`,
    `<h2>Sources</h2><ul>${sources.map((s) => `<li><a href="${esc(s.url)}" rel="nofollow noopener">${esc(s.title)}</a></li>`).join('')}</ul>`,
  ].join('\n');
}

export async function researchTool(name) {
  const { data: t, urls } = await researchJSON({ system: SYSTEM, prompt: `Research this AI tool: ${name}`, schema: Tool, maxSearches: 5, feature: 'tools' });
  if (!t || !t.found) return null;
  // Keep only sources that really came back from the web search.
  const sources = t.sources.filter((s) => /^https:\/\//.test(s.url) && fromResults(s.url, urls)).slice(0, 6);
  if (!sources.length) return null;
  const checked = new Date().toISOString().slice(0, 10);
  return {
    title: t.name,
    slug: slugify(t.name),
    excerpt: t.summary,
    html: toolHtml(t, sources),
    meta: {
      website: /^https?:\/\//.test(t.website) ? t.website : '', maker: t.maker, canadian: t.canadian_company,
      category: t.category, free: t.free_option, pricing: t.pricing, checked, sources,
    },
  };
}

export async function draftTools(names, log = console.log) {
  const existing = await existingSlugs('tools');
  const created = [];
  for (const name of names) {
    if (existing.has(slugify(name))) { log(`exists: ${name}`); continue; }
    try {
      const tool = await researchTool(name);
      if (!tool) { log(`skipped (no reliable sources): ${name}`); continue; }
      if (existing.has(tool.slug)) { log(`exists: ${tool.title}`); continue; }
      await createContent('tools', { ...tool, status: 'draft', tags: [tool.meta.category] });
      existing.add(tool.slug);
      created.push(tool.title);
      log(`drafted: ${tool.title} (${tool.meta.sources.length} sources)`);
    } catch (e) {
      log(`failed: ${name}: ${e.message}`);
    }
  }
  return created;
}
