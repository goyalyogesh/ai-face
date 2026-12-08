'use client';
// Newsletter signup form. `source` records where the person signed up (kept with their consent record).
import { useState } from 'react';

const CONSENT = 'Yes, send me the AI Face weekly email. I can unsubscribe at any time.';

export default function NewsletterForm({ source = 'site', compact = false }) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState({ status: 'idle' });

  async function submit(e) {
    e.preventDefault();
    const website = e.currentTarget.elements.website?.value || '';
    setState({ status: 'loading' });
    try {
      const res = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, consent, source, website }) });
      const data = await res.json();
      setState(res.ok ? { status: 'done' } : { status: 'error', message: data.error || 'Something went wrong.' });
    } catch {
      setState({ status: 'error', message: 'Could not connect. Please try again.' });
    }
  }

  if (state.status === 'done') {
    return <p className="nl-done" role="status">Thanks, you are on the list. The newsletter is launching soon, and we will email you when the first issue goes out.</p>;
  }
  return (
    <form className={compact ? 'nl-form nl-compact' : 'nl-form'} onSubmit={submit}>
      <div className="nl-row">
        <label className="sr-only" htmlFor={`nl-${source}`}>Email address</label>
        <input id={`nl-${source}`} type="email" required autoComplete="email" placeholder="you@example.ca" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn" type="submit" disabled={state.status === 'loading' || !consent}>{state.status === 'loading' ? 'Signing up…' : 'Subscribe'}</button>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <label className="nl-consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        <span>{CONSENT} See our <a href="/privacy">privacy policy</a>.</span>
      </label>
      {state.status === 'error' && <p className="nl-error" role="alert">{state.message}</p>}
    </form>
  );
}
