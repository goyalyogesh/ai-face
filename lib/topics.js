// Fixed news topics, so the /news topic filter stays short and consistent.
// New stories pick from NEWS_TOPICS (see lib/summarize.js); older free-text labels are mapped by ALIASES.
export const NEWS_TOPICS = [
  'Business', 'Policy & law', 'Jobs', 'Safety & security', 'Privacy', 'Health', 'Education',
  'Research', 'Tools & apps', 'Chatbots', 'Creative & media', 'Environment',
];

const ALIASES = {
  policy: 'Policy & law', law: 'Policy & law', government: 'Policy & law', regulation: 'Policy & law', copyright: 'Policy & law',
  security: 'Safety & security', safety: 'Safety & security', scams: 'Safety & security', cybersecurity: 'Safety & security',
  tools: 'Tools & apps', productivity: 'Tools & apps', writing: 'Tools & apps', translation: 'Tools & apps', 'search & research': 'Tools & apps', 'images & design': 'Tools & apps', shopping: 'Tools & apps', consumers: 'Tools & apps',
  music: 'Creative & media', media: 'Creative & media', art: 'Creative & media', entertainment: 'Creative & media',
  energy: 'Environment', climate: 'Environment',
  chips: 'Research', space: 'Research', science: 'Research', transportation: 'Research',
  startups: 'Business', investment: 'Business', economy: 'Business',
  workers: 'Jobs', employment: 'Jobs', 'workers and job seekers': 'Jobs',
  schools: 'Education', students: 'Education', healthcare: 'Health', medicine: 'Health',
};

const CANON = Object.fromEntries(NEWS_TOPICS.map((t) => [t.toLowerCase(), t]));

// Maps a stored label to a fixed topic; unknown labels are kept as they are.
export function normalizeTopic(label) {
  const k = String(label).trim().toLowerCase();
  return CANON[k] || ALIASES[k] || label;
}

export const normalizeTopics = (labels = []) => [...new Set(labels.map(normalizeTopic))];
