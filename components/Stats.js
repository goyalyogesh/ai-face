// "By the numbers" grid, from lib/stats.js.
export default function Stats({ stats }) {
  if (!stats) return null;
  const items = [
    [stats.news, 'news stories explained'],
    [stats.canada, 'Canadian stories'],
    [stats.learn, 'plain-language guides'],
    [stats.tools, 'AI tools reviewed'],
    [stats.events, 'Canadian AI events listed'],
    [stats.factchecks, 'fact-check articles'],
  ].filter(([n]) => n > 0);
  return (
    <div className="stats">
      {items.map(([n, label]) => <div key={label} className="stat"><span className="stat-n">{n.toLocaleString('en-CA')}</span><span className="stat-l">{label}</span></div>)}
    </div>
  );
}
