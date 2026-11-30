import Script from 'next/script';

/** Plausible: no cookies and no personal data, so no consent banner is needed. Renders nothing until a domain is set. */
export function Analytics({ domain }: { domain?: string }) {
  if (!domain) return null;
  return <Script defer data-domain={domain} src="https://plausible.io/js/script.tagged-events.js" strategy="afterInteractive" />;
}
