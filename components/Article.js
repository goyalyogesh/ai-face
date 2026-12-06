// Shared pieces for section detail pages.
import Link from 'next/link';

export function Crumbs({ section, href }) {
  return <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href={href}>{section}</Link></nav>;
}

export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function breadcrumbLd(site, section, href, title, url) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site },
      { '@type': 'ListItem', position: 2, name: section, item: site + href },
      { '@type': 'ListItem', position: 3, name: title, item: url },
    ],
  };
}

// Post body from WordPress, already sanitized by lib/content.js (cleanHtml).
export function Body({ html }) {
  return <div className="prose body" dangerouslySetInnerHTML={{ __html: html }} />;
}
