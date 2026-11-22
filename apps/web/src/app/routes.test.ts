import { describe, expect, it } from 'vitest';
import { SITE_URL } from '@/seo';
import { GET as llmsFull } from './llms-full.txt/route';
import { GET as llms } from './llms.txt/route';
import { GET as robots } from './robots.txt/route';
import { GET as sitemapIndex } from './sitemap.xml/route';
import { GET as sitemapSection, generateStaticParams } from './sitemaps/[name]/route';

describe('SEO route handlers', () => {
  it('serves the sitemap index as XML', async () => {
    const res = sitemapIndex();
    expect(res.headers.get('Content-Type')).toContain('application/xml');
    expect(await res.text()).toContain(`<loc>${SITE_URL}sitemaps/pages.xml</loc>`);
  });

  it('serves each section sitemap, and prerenders exactly the sections that exist', async () => {
    expect(generateStaticParams()).toEqual([{ name: 'pages.xml' }]);
    const res = await sitemapSection(new Request('http://x'), { params: Promise.resolve({ name: 'pages.xml' }) });
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('application/xml');
    expect(await res.text()).toContain('<urlset');
  });

  it('answers 404 for a sitemap that does not exist', async () => {
    const res = await sitemapSection(new Request('http://x'), { params: Promise.resolve({ name: 'nope.xml' }) });
    expect(res.status).toBe(404);
  });

  it('serves robots.txt as plain text that points at the sitemap', async () => {
    const res = robots();
    expect(res.headers.get('Content-Type')).toContain('text/plain');
    expect(await res.text()).toContain(`Sitemap: ${SITE_URL}sitemap.xml`);
  });

  it('serves llms.txt and llms-full.txt as plain text', async () => {
    expect(llms().headers.get('Content-Type')).toContain('text/plain');
    expect(await llms().text()).toMatch(/^# Parao/);
    expect(await llmsFull().text()).toContain('## Frequently asked questions');
  });
});
