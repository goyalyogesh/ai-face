import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import './globals.css';
import Link from 'next/link';
import { SITE, NAME, TAGLINE, DESCRIPTION, NAV } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${NAME}: ${TAGLINE}`, template: `%s | ${NAME}` },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { siteName: NAME, type: 'website', locale: 'en_CA', title: `${NAME}: ${TAGLINE}`, description: DESCRIPTION },
};

const org = {
  '@context': 'https://schema.org', '@type': 'Organization', name: NAME, url: SITE,
  description: DESCRIPTION, areaServed: 'CA', nonprofitStatus: 'NonprofitType',
};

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
              <p>{TAGLINE}. A free, non-commercial educational project.</p>
            </div>
            <div>
              <p>News summaries are written with AI assistance from the linked sources. Always check the original source for full details.</p>
              <p><Link href="/about">About and editorial policy</Link></p>
            </div>
          </div>
        </footer>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}
