'use client';
// Shown only if a page cannot load and there is no saved copy to fall back on (for example,
// WordPress is briefly down on a page that has never been cached).
export default function Error({ reset }) {
  return (
    <div className="wrap narrow section">
      <h1 className="page-title">This page did not load</h1>
      <p>Something went wrong on our side. Please try again in a minute.</p>
      <p><button type="button" className="btn" onClick={() => reset()}>Try again</button></p>
    </div>
  );
}
