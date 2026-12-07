'use client';
// "Check a claim" form: posts to /api/check and shows the verdict with its sources.
import { useState } from 'react';

const EXAMPLES = [
  'AI chatbots can remember everything you have ever told them.',
  'Canada has a federal minister responsible for artificial intelligence.',
  'AI-generated images can always be spotted by looking at the hands.',
];

export default function CheckForm() {
  const [claim, setClaim] = useState('');
  const [state, setState] = useState({ status: 'idle' });

  async function submit(e) {
    e.preventDefault();
    const website = e.currentTarget.elements.website?.value || '';
    setState({ status: 'loading' });
    try {
      let res = await fetch('/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ claim, website }) });
      let data = await res.json();
      // Checks run in the background: poll until the result is ready (up to about 2.5 minutes).
      const id = data.id;
      for (let i = 0; res.ok && data.status === 'running'; i++) {
        if (i >= 50) { setState({ status: 'error', message: 'The check is taking too long. Please try again.' }); return; }
        await new Promise((r) => setTimeout(r, 3000));
        res = await fetch(`/api/check?id=${encodeURIComponent(id)}`);
        data = await res.json();
      }
      setState(res.ok ? { status: 'done', data } : { status: 'error', message: data.error || 'Something went wrong.' });
    } catch {
      setState({ status: 'error', message: 'Could not reach the fact-checker. Please try again.' });
    }
  }

  const d = state.data;
  return (
    <div className="checker">
      <form onSubmit={submit}>
        <label htmlFor="claim">Paste or type a claim about AI</label>
        <textarea id="claim" value={claim} onChange={(e) => setClaim(e.target.value)} maxLength={300} rows={3} required minLength={10}
          placeholder="For example: AI chatbots can remember everything you have ever told them." />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <div className="checker-row">
          <span className="count">{claim.length}/300</span>
          <button className="btn" type="submit" disabled={state.status === 'loading' || claim.trim().length < 10}>
            {state.status === 'loading' ? 'Checking sources…' : 'Check this claim'}
          </button>
        </div>
        {state.status === 'idle' && (
          <p className="examples">Try: {EXAMPLES.map((x) => <button key={x} type="button" className="chip" onClick={() => setClaim(x)}>{x}</button>)}</p>
        )}
      </form>

      <div aria-live="polite">
        {state.status === 'loading' && <p className="checking">Searching the web and reading sources. This usually takes 15 to 40 seconds.</p>}
        {state.status === 'error' && <p className="notice">{state.message}</p>}
        {state.status === 'done' && d.notAi && <p className="notice">This tool only checks claims about artificial intelligence. Try a claim about AI tools, companies, research or rules.</p>}
        {state.status === 'done' && !d.notAi && (
          <div className={`verdict verdict-${d.verdict}`}>
            <p className="verdict-label">{d.label}</p>
            <p className="verdict-head">{d.headline}</p>
            <p>{d.explanation}</p>
            {d.sources?.length > 0 && (
              <>
                <h3>Sources</h3>
                <ul>{d.sources.map((s) => <li key={s.url}><a href={s.url} rel="nofollow noopener" target="_blank">{s.title}</a></li>)}</ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
