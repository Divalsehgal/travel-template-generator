import { describe, expect, it, vi } from 'vitest';
import { SECTIONS, prerenderPaths, robotsTxt, sectionXml, sitemapIndexXml } from './sitemap';
import { SITE_URL } from './site';

vi.mock('./git', () => ({ gitDate: (file: string) => (file.includes('pricing') ? '2026-11-22T10:00:00+05:30' : undefined) }));

describe('sitemap index', () => {
  it('lists one sitemap file per section', () => {
    const xml = sitemapIndexXml();
    expect(xml).toContain('<sitemapindex');
    for (const name of Object.keys(SECTIONS)) expect(xml).toContain(`<loc>${SITE_URL}sitemaps/${name}.xml</loc>`);
  });
});

describe('section sitemap', () => {
  it('lists each public page with its absolute url', () => {
    const xml = sectionXml('pages') ?? '';
    expect(xml).toContain(`<loc>${SITE_URL}</loc>`);
    expect(xml).toContain(`<loc>${SITE_URL}pricing/</loc>`);
  });

  it('adds lastmod from git when it is known, and leaves it out when it is not', () => {
    const xml = sectionXml('pages') ?? '';
    expect(xml).toContain('<lastmod>2026-11-22T10:00:00+05:30</lastmod>');
    expect(xml.match(/<lastmod>/g)).toHaveLength(1);
  });

  it('is null for a section that does not exist', () => {
    expect(sectionXml('nope')).toBeNull();
  });
});

describe('prerenderPaths', () => {
  it('returns every path across the sections', () => {
    expect(prerenderPaths()).toEqual(['/', '/pricing/', '/privacy/', '/terms/', '/refunds/', '/contact/']);
  });
});

describe('robotsTxt', () => {
  it('blocks the private routes and points at the sitemap index', () => {
    const txt = robotsTxt();
    expect(txt).toContain('Disallow: /packages/');
    expect(txt).toContain('Disallow: /q/');
    expect(txt).toContain(`Sitemap: ${SITE_URL}sitemap.xml`);
  });
});
