import { afterEach, describe, expect, it, vi } from 'vitest';
import { NOINDEX_ROUTES, SITE_URL, absoluteUrl, isNoindex, normalizePath } from './site';

describe('normalizePath', () => {
  it.each([
    ['', '/'],
    ['/', '/'],
    ['pricing', '/pricing/'],
    ['/pricing', '/pricing/'],
    ['//a//b//', '/a/b/'],
    ['/sitemap.xml', '/sitemap.xml'],
    ['/sitemaps/pages.xml/', '/sitemaps/pages.xml'],
  ])('turns %j into %j', (input, expected) => {
    expect(normalizePath(input)).toBe(expected);
  });
});

describe('absoluteUrl', () => {
  it('joins a path onto the site url', () => {
    expect(absoluteUrl('/pricing')).toBe(`${SITE_URL}pricing/`);
    expect(absoluteUrl('/')).toBe(SITE_URL);
  });
});

describe('isNoindex', () => {
  it('flags private routes and everything under them', () => {
    for (const route of NOINDEX_ROUTES) expect(isNoindex(route)).toBe(true);
    expect(isNoindex('/q/abc123/')).toBe(true);
    expect(isNoindex('/packages/new')).toBe(true);
  });

  it('leaves the public pages indexable', () => {
    expect(isNoindex('/')).toBe(false);
    expect(isNoindex('/pricing/')).toBe(false);
  });
});

describe('SITE_URL', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('always ends with a slash, however the env value is written', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://parao.example');
    vi.resetModules();
    expect((await import('./site')).SITE_URL).toBe('https://parao.example/');
  });

  it('keeps a slash that is already there, and a base path', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://parao.example/app/');
    vi.resetModules();
    expect((await import('./site')).SITE_URL).toBe('https://parao.example/app/');
  });

  it('falls back to localhost when nothing is set', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', undefined as unknown as string);
    vi.resetModules();
    expect((await import('./site')).SITE_URL).toBe('http://localhost:3000/');
  });
});
