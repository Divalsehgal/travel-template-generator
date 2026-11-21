import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SITE_FAQ, SITE_URL } from '@/seo';
import Landing, { metadata as landingMeta } from './(marketing)/page';
import Pricing, { metadata as pricingMeta } from './(marketing)/pricing/page';

vi.mock('firebase/firestore', () => ({ addDoc: vi.fn(), collection: vi.fn() }));
vi.mock('@/config/firebase', () => ({ db: {} }));

const jsonLdOf = (html: string) => {
  const match = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  return JSON.parse(match?.[1] ?? '{}') as { '@graph': { '@type': string }[] };
};

describe('home page (server render)', () => {
  const html = renderToString(<Landing />);

  it('has its h1 in the static HTML, so crawlers see it without running scripts', () => {
    expect(html).toMatch(/<h1[^>]*>Quote the trip before they ask someone else\.<\/h1>/);
  });

  it('puts every FAQ question in the HTML', () => {
    for (const f of SITE_FAQ) expect(html).toContain(f.q);
  });

  it('describes itself to search engines with WebSite, Organization, SoftwareApplication and FAQPage', () => {
    expect(jsonLdOf(html)['@graph'].map((n) => n['@type'])).toEqual(['WebSite', 'Organization', 'SoftwareApplication', 'FAQPage']);
  });

  it('is indexable and canonical to the site root', () => {
    expect(landingMeta.alternates?.canonical).toBe(SITE_URL);
    expect(landingMeta.robots).toEqual({ index: true, follow: true });
  });
});

describe('pricing page (server render)', () => {
  const html = renderToString(<Pricing />);

  it('has its h1 in the static HTML', () => {
    expect(html).toMatch(/<h1[^>]*>Free while we build it with you\.<\/h1>/);
  });

  it('is honest that Pro is planned, not available', () => {
    expect(html).toContain('Pro, coming soon');
    expect(html).toContain('Join the Pro waitlist');
  });

  it('has a breadcrumb trail and its own canonical url', () => {
    expect(jsonLdOf(html)['@graph'].map((n) => n['@type'])).toEqual(['WebPage', 'BreadcrumbList']);
    expect(pricingMeta.alternates?.canonical).toBe(`${SITE_URL}pricing/`);
  });
});
