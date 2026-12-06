// Shared Claude helpers: one client, the default model, and a web-research call that returns
// schema-checked JSON plus the list of URLs the web search actually returned (for grounding checks).
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

export const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';

let client;
export const claude = () => (client ||= new Anthropic());

const BASE = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };

// Plain structured call (no tools). Returns parsed object or null (refusal / unreadable).
export async function askJSON({ system, prompt, schema, effort = 'low', maxTokens = 8000 }) {
  const res = await claude().beta.messages.parse({
    ...BASE, model: MODEL, max_tokens: maxTokens, system,
    output_config: { effort, format: betaZodOutputFormat(schema) },
    messages: [{ role: 'user', content: prompt }],
  });
  if (res.stop_reason === 'refusal') return null;
  return res.parsed_output ?? null;
}

// Web-research call: Claude may search the web, then answers in the given JSON schema.
// Returns { data, urls } where urls is the set of result URLs the searches returned.
export async function researchJSON({ system, prompt, schema, maxSearches = 5, effort = 'medium', maxTokens = 16000, allowedDomains, blockedDomains }) {
  const tool = { type: 'web_search_20260318', name: 'web_search', max_uses: maxSearches };
  if (allowedDomains) tool.allowed_domains = allowedDomains;
  else if (blockedDomains) tool.blocked_domains = blockedDomains;

  const messages = [{ role: 'user', content: prompt }];
  const urls = new Set();
  let container;
  for (let turn = 0; turn < 6; turn++) {
    const res = await claude().beta.messages.parse({
      ...BASE, model: MODEL, max_tokens: maxTokens, system, tools: [tool], messages,
      ...(container ? { container } : {}),
      output_config: { effort, format: betaZodOutputFormat(schema) },
    });
    if (res.container?.id) container = res.container.id;
    for (const block of res.content) {
      if (block.type === 'web_search_tool_result' && Array.isArray(block.content)) {
        block.content.forEach((r) => r.url && urls.add(r.url));
      }
    }
    if (res.stop_reason === 'pause_turn') { messages.push({ role: 'assistant', content: res.content }); continue; }
    if (res.stop_reason === 'refusal') return { data: null, urls };
    return { data: res.parsed_output ?? null, urls };
  }
  throw new Error('research turn still paused after 6 resumes');
}

// True when `url` is one of the search results (ignoring trailing slash, query and hash).
export function fromResults(url, urls) {
  const norm = (u) => { try { const x = new URL(u); return (x.host.replace(/^www\./, '') + x.pathname).replace(/\/$/, ''); } catch { return u; } };
  const target = norm(url);
  for (const u of urls) if (norm(u) === target) return true;
  return false;
}
