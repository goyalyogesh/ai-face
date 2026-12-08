// Uses Claude to decide whether a story is worth publishing and to write the plain-language summary.
// Two steps to save cost: a cheap Haiku screen for every story, then the main model only for stories that pass.
import { z } from 'zod';
import { askJSON, MODEL, FAST_MODEL } from './claude.js';
import { NEWS_TOPICS } from './topics.js';

const Review = z.object({
  is_ai_news: z.boolean().describe('True only if the story is mainly about artificial intelligence.'),
  same_story_as_recent: z.boolean().describe('True if one of the recently published headlines already covers the same event.'),
  enough_info: z.boolean().describe('False if the text is too thin to summarize accurately.'),
  importance: z.number().int().min(1).max(5).describe('How interesting or useful this is to a general reader: 1 = trivial, promotional or niche industry/insider news, 2 = minor, 3 = a general reader would find it worth knowing, 4 = important, 5 = major news.'),
  canadian_relevance: z.number().int().min(0).max(3).describe('0 = none, 1 = indirect, 2 = clearly affects Canadians, 3 = Canadian story.'),
  headline: z.string().describe('Clear, factual headline, at most 90 characters, no clickbait.'),
  summary: z.string().describe('2 to 3 short plain-language sentences on what happened, at most 60 words.'),
  why_it_matters: z.string().describe('1 to 2 short sentences (at most 45 words) on why this matters to an ordinary person in Canada.'),
  topics: z.array(z.enum(NEWS_TOPICS)).describe('1 to 3 topics from the list that best fit the story, most relevant first.'),
});

const SYSTEM = `You write for AI Face (aiface.ca), a non-profit site that explains AI news to Canadians in plain language.
Readers are not technical: students, parents, seniors, small business owners.

Rules:
- Use only facts in the story text you are given. Never add numbers, names, dates or claims that are not in it.
- If the text is too thin to summarize accurately, set enough_info to false. Judge importance on the topic itself, not on how much text you were given.
- Stories about safety, privacy, scams, jobs, children, health, government rules or everyday tools are usually worth knowing (3 or more) for this audience.
- Plain words, short sentences, Canadian spelling (colour, centre, organization). Explain any technical term in a few words.
- Neutral tone. No hype, no opinions, no marketing language.
- Write the summary in your own words; do not copy sentences from the source.
- Product announcements count as news only if they change what ordinary people can do; minor feature updates and sponsored posts get importance 1 or 2.`;

const storyText = (item, recent) => `Recently published headlines:\n${recent.map((t) => `- ${t}`).join('\n') || '(none)'}\n\nNew story to review:\nSource: ${item.source}${item.canadian ? ' (Canadian outlet)' : ''}\nPublished: ${item.publishedAt}\nTitle: ${item.title}\nFeed summary: ${item.excerpt || '(none)'}\nArticle text: ${item.text || '(not available)'}`;

// Step 1, cheap screen (Haiku): is this story worth a full review? Only the judgement fields, no writing.
const Screen = Review.pick({ is_ai_news: true, same_story_as_recent: true, enough_info: true, importance: true, canadian_relevance: true });

export async function screenStory(item, recent = []) {
  return askJSON({
    model: FAST_MODEL, effort: 'low', maxTokens: 1500, schema: Screen, feature: 'news-screen',
    system: `${SYSTEM}\n\nYou are doing a first quick screen. Only judge the story; do not write anything. If you are unsure, rate importance one point higher rather than lower: a second, careful review follows.`,
    prompt: storyText(item, recent),
  });
}

// Passed the screen: deserves the full review. Slightly looser than shouldPublish, since the full review decides.
export const passesScreen = (r) => r && r.is_ai_news && r.enough_info && !r.same_story_as_recent && (r.importance >= 3 || (r.importance >= 2 && r.canadian_relevance >= 1));

// Step 2, full review (main model): judges again and writes the summary.
// Returns the review object, or null when Claude declines or the answer cannot be read.
// `recent` is a list of headlines already published, used to avoid covering one event twice.
export async function reviewStory(item, recent = []) {
  return askJSON({ model: MODEL, effort: 'low', maxTokens: 4000, schema: Review, feature: 'news-write', system: SYSTEM, prompt: storyText(item, recent) });
}

// Publishing rule: AI stories that are useful to a general reader, or that matter to Canada.
export function shouldPublish(r) {
  return r.is_ai_news && r.enough_info && !r.same_story_as_recent && (r.importance >= 3 || (r.importance >= 2 && r.canadian_relevance >= 2));
}
