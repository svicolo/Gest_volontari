import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Gestionale Trasporti - Associazione Volontariato',
  description: 'App gestionale per trasporti disabili e anziani',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Trasporti Volontari',
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <nav className="navbar no-print">
          <Link href="/" className="navbar-brand">
            🚗 Trasporti Volontari
          </Link>
          <div className="navbar-nav">
            <Link href="/ufficio" className="nav-link">Trasporti</Link>
            <Link href="/anagrafiche" className="nav-link">Anagrafiche</Link>
            <Link href="/report" className="nav-link">Report</Link>
            <Link href="/autista" className="nav-link" style={{ marginLeft: '10px', padding: '5px 10px', background: 'var(--success-color)', color: 'white', borderRadius: '5px' }}>App Autisti</Link>
          </div>
        </nav>
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
