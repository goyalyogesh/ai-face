import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="wrap narrow section">
      <h1 className="page-title">Page not found</h1>
      <p>This page does not exist or has moved. <Link href="/news">See the latest AI news</Link>.</p>
    </section>
  );
}
