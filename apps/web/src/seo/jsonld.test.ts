import { describe, expect, it } from 'vitest';
import { SITE_FAQ } from './faq';
import { breadcrumbJsonLd, faqJsonLd, graph, serializeJsonLd, softwareJsonLd, webPageJsonLd, websiteJsonLd } from './jsonld';
import { pageMeta } from './meta';
import { SITE_URL } from './site';

describe('JSON-LD builders', () => {
  it('describes the site and the organisation behind it, linked by id', () => {
    const [site, org] = websiteJsonLd();
    expect(site).toMatchObject({ '@type': 'WebSite', name: 'Parao', url: SITE_URL });
    expect(org).toMatchObject({ '@type': 'Organization' });
    expect(site?.publisher).toEqual({ '@id': org?.['@id'] });
  });

  it('describes the app as free software', () => {
    expect(softwareJsonLd()).toMatchObject({ '@type': 'SoftwareApplication', offers: { price: '0', priceCurrency: 'INR' } });
  });

  it('turns every FAQ item into a question with an answer', () => {
    const node = faqJsonLd(SITE_FAQ) as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(node.mainEntity).toHaveLength(SITE_FAQ.length);
    expect(node.mainEntity[0]).toMatchObject({ name: SITE_FAQ[0]?.q, acceptedAnswer: { text: SITE_FAQ[0]?.a } });
  });

  it('numbers breadcrumb items from one with absolute urls', () => {
    const node = breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Pricing', path: '/pricing/' },
    ]) as { itemListElement: { position: number; item: string }[] };
    expect(node.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(node.itemListElement[1]?.item).toBe(`${SITE_URL}pricing/`);
  });

  it('adds dateModified to a web page only when it has one', () => {
    const meta = pageMeta({ path: '/pricing', title: 'Pricing', description: 'x' });
    expect(webPageJsonLd(meta, '2026-11-22T00:00:00+05:30')).toHaveProperty('dateModified');
    expect(webPageJsonLd(meta)).not.toHaveProperty('dateModified');
  });

  it('flattens nested node lists into one @graph', () => {
    const g = graph(websiteJsonLd(), softwareJsonLd()) as { '@context': string; '@graph': unknown[] };
    expect(g['@context']).toBe('https://schema.org');
    expect(g['@graph']).toHaveLength(3);
  });
});

describe('serializeJsonLd', () => {
  it('escapes < so data can not close the script tag', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
});
