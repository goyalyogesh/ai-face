// News sources read by the ingest pipeline. All were checked on 6 December 2026.
// `canadian: true` sources are general Canadian outlets: Claude keeps only their AI stories.
// To add a source, add a line with a working RSS or Atom feed URL.
export const SOURCES = [
  // Canadian
  { name: 'Government of Canada (ISED)', url: 'https://api.io.canada.ca/io-server/gc/news/en/v2?dept=departmentofindustry&type=newsreleases&sort=publishedDate&orderBy=desc&pick=30&format=atom', canadian: true },
  { name: 'BetaKit', url: 'https://betakit.com/feed/', canadian: true },
  { name: 'CBC Technology', url: 'https://www.cbc.ca/webfeed/rss/rss-technology', canadian: true },
  { name: 'The Globe and Mail', url: 'https://www.theglobeandmail.com/arc/outboundfeeds/rss/category/business/technology/', canadian: true },
  { name: 'CIFAR', url: 'https://cifar.ca/feed/', canadian: true },
  // Global
  { name: 'TechCrunch', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { name: 'The Verge', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
  { name: 'MIT Technology Review', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed' },
  { name: 'Ars Technica', url: 'https://arstechnica.com/ai/feed/' },
  { name: 'OpenAI', url: 'https://openai.com/news/rss.xml' },
  { name: 'Google AI', url: 'https://blog.google/technology/ai/rss/' },
  { name: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml' },
];
