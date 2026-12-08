'use client';
// Filters for the news list: search, topic, date range, Canada-only and sort order.
// Filtering happens in the browser on the stories the page already has, so results update instantly.
// The choices are kept in the address (?topic=Jobs&sort=oldest ...) so a filtered view can be shared.
import { useEffect, useMemo, useState } from 'react';
import NewsCard from '@/components/NewsCard';

const RANGES = [
  { value: '', label: 'Any time' },
  { value: '1', label: 'Past 24 hours' },
  { value: '7', label: 'Past week' },
  { value: '30', label: 'Past month' },
];
const DEFAULTS = { q: '', topic: '', range: '', sort: 'newest', canada: false };

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  return {
    q: p.get('q') || '',
    topic: p.get('topic') || '',
    range: RANGES.some((r) => r.value === p.get('range')) ? p.get('range') : '',
    sort: p.get('sort') === 'oldest' ? 'oldest' : 'newest',
    canada: p.get('canada') === '1',
  };
}

function writeUrl(f) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.topic) p.set('topic', f.topic);
  if (f.range) p.set('range', f.range);
  if (f.sort !== 'newest') p.set('sort', f.sort);
  if (f.canada) p.set('canada', '1');
  const qs = p.toString();
  window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
}

export default function NewsFilters({ items, showCanada = true }) {
  const [f, setF] = useState(DEFAULTS);
  const set = (patch) => setF((prev) => { const next = { ...prev, ...patch }; writeUrl(next); return next; });

  useEffect(() => { setF(readUrl()); }, []);

  // Topics that appear in these stories, most common first.
  const topics = useMemo(() => {
    const count = {};
    items.forEach((i) => i.topics?.forEach((t) => { count[t] = (count[t] || 0) + 1; }));
    return Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t, n]) => ({ t, n }));
  }, [items]);

  const shown = useMemo(() => {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const since = f.range ? Date.now() - Number(f.range) * 86400e3 : 0;
    const list = items.filter((i) => {
      if (f.topic && !i.topics?.includes(f.topic)) return false;
      if (f.canada && !i.canadian) return false;
      if (since && new Date(i.sourcePublishedAt).getTime() < since) return false;
      if (words.length) {
        const text = `${i.title} ${i.summary} ${i.source?.name || ''} ${(i.topics || []).join(' ')}`.toLowerCase();
        if (!words.every((w) => text.includes(w))) return false;
      }
      return true;
    });
    const dir = f.sort === 'oldest' ? 1 : -1;
    return list.sort((a, b) => dir * (new Date(a.sourcePublishedAt) - new Date(b.sourcePublishedAt)));
  }, [items, f]);

  const active = f.q || f.topic || f.range || f.canada || f.sort !== 'newest';

  return (
    <>
      <div className="filters" role="search" aria-label="Filter news">
        <div className="filters-row">
          <label className="filter-search">
            <span className="sr-only">Search news</span>
            <input type="search" placeholder="Search stories…" value={f.q} onChange={(e) => set({ q: e.target.value })} />
          </label>
          <label className="filter-select">
            <span>Date</span>
            <select value={f.range} onChange={(e) => set({ range: e.target.value })}>
              {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </label>
          <label className="filter-select">
            <span>Sort</span>
            <select value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          {showCanada && (
            <label className="filter-check">
              <input type="checkbox" checked={f.canada} onChange={(e) => set({ canada: e.target.checked })} />
              <span>Canada only</span>
            </label>
          )}
        </div>
        {topics.length > 1 && (
          <div className="filter-topics" role="group" aria-label="Topic">
            <button type="button" className="chip" aria-pressed={!f.topic} onClick={() => set({ topic: '' })}>All topics</button>
            {topics.map(({ t, n }) => (
              <button key={t} type="button" className="chip" aria-pressed={f.topic === t} onClick={() => set({ topic: f.topic === t ? '' : t })}>
                {t} <span className="chip-n">{n}</span>
              </button>
            ))}
          </div>
        )}
        <p className="filter-status" aria-live="polite">
          {active ? `Showing ${shown.length} of ${items.length} stories` : `${items.length} stories`}
          {active && <button type="button" className="filter-clear" onClick={() => { setF(DEFAULTS); writeUrl(DEFAULTS); }}>Clear filters</button>}
        </p>
      </div>
      {shown.length
        ? <div className="list">{shown.map((i) => <NewsCard key={i.slug} item={i} />)}</div>
        : <p className="notice">No stories match these filters. <button type="button" className="filter-clear" onClick={() => { setF(DEFAULTS); writeUrl(DEFAULTS); }}>Clear filters</button></p>}
    </>
  );
}
