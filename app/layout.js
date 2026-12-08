import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import './globals.css';
import Link from 'next/link';
import { SITE, NAME, TAGLINE, DESCRIPTION, NAV, GOOGLE_VERIFICATION } from '@/lib/site';
import Analytics, { CookieSettings } from '@/components/Analytics';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${NAME}: ${TAGLINE}`, template: `%s | ${NAME}` },
  description: DESCRIPTION,
  applicationName: NAME,
  alternates: { canonical: '/', types: { 'application/rss+xml': [{ url: '/feed.xml', title: `${NAME} AI news` }] } },
  openGraph: { siteName: NAME, type: 'website', locale: 'en_CA', url: '/', title: `${NAME}: ${TAGLINE}`, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: `${NAME}: ${TAGLINE}`, description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  ...(GOOGLE_VERIFICATION && { verification: { google: GOOGLE_VERIFICATION } }),
};

export const viewport = { themeColor: '#14161f' };

const ld = [
  {
    '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#org`, name: NAME, url: SITE,
    logo: `${SITE}/apple-icon`, description: DESCRIPTION, areaServed: { '@type': 'Country', name: 'Canada' },
  },
  {
    '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#website`, name: NAME, url: SITE,
    description: DESCRIPTION, inLanguage: 'en-CA', publisher: { '@id': `${SITE}/#org` },
  },
];

export default function RootLayout({ children }) {
  return (
    <html lang="en-CA">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header">
          <div className="wrap bar">
            <Link href="/" className="logo" aria-label={`${NAME} home`}>
              <span className="logo-mark" aria-hidden="true">AI</span>
              <span className="logo-text">Face<span className="logo-dot">.ca</span></span>
            </Link>
            <nav aria-label="Main">
              {NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap foot">
            <div>
              <p className="foot-name">{NAME}</p>
              <p>{TAGLINE}. A free, ad-free public-education project.</p>
            </div>
            <div>
              <p className="foot-links">
                <Link href="/newsletter">Newsletter</Link>
                <Link href="/support">Support us</Link>
                <Link href="/about">About</Link>
                <Link href="/standards">Editorial standards</Link>
                <Link href="/privacy">Privacy</Link>
                <a href="/feed.xml">RSS</a>
                <CookieSettings />
              </p>
            </div>
          </div>
        </footer>
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </body>
    </html>
  );
}
