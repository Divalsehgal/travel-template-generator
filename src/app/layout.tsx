import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import '../design/tokens.css';
import '../design/base.css';

// Self-hosted by next/font: no layout shift, no request to Google at runtime.
const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument', display: 'swap' });

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Parao: travel quotation maker for tour operators', template: '%s | Parao' },
  description:
    'Make a proper trip quote in about a minute: day-by-day itinerary, price with GST and advance, terms, and a link your customer can accept. Built for tour operators and trek organisers.',
  applicationName: 'Parao',
  openGraph: { type: 'website', siteName: 'Parao', title: 'Parao: trip quotes, ready to send', description: 'Itinerary, price, GST, advance and a link to accept. In about a minute.' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#171b1e' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
