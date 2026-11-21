import { describe, expect, it } from 'vitest';
import { DESCRIPTION_MAX, TITLE_MAX, metaDescription, pageMeta, pageTitle } from './meta';
import { SITE_URL } from './site';

describe('pageTitle', () => {
  it('appends the brand', () => {
    expect(pageTitle('Pricing')).toBe('Pricing | Parao');
  });

  it('does not repeat the brand when the title already has it', () => {
    expect(pageTitle('Parao: travel quotation maker')).toBe('Parao: travel quotation maker');
  });

  it('shortens long titles so the whole title fits', () => {
    const title = pageTitle('A very long title about quoting trips for tour operators across the Himalaya');
    expect(title.length).toBeLessThanOrEqual(TITLE_MAX);
    expect(title.endsWith('| Parao')).toBe(true);
  });

  it('also caps a long title that carries the brand', () => {
    expect(pageTitle(`Parao ${'word '.repeat(30)}`).length).toBeLessThanOrEqual(TITLE_MAX);
  });
});

describe('metaDescription', () => {
  it('strips markdown and caps the length', () => {
    const text = metaDescription(`**Bold** [link](https://x.com) ${'word '.repeat(60)}`);
    expect(text.startsWith('Bold link word')).toBe(true);
    expect(text.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });
});

describe('pageMeta', () => {
  it('builds the title, description, canonical url and robots flag for a page', () => {
    expect(pageMeta({ path: '/pricing', title: 'Pricing', description: 'Free during early access.' })).toEqual({
      path: '/pricing',
      title: 'Pricing | Parao',
      description: 'Free during early access.',
      canonical: `${SITE_URL}pricing/`,
      noindex: false,
    });
  });

  it('marks private pages noindex', () => {
    expect(pageMeta({ path: '/settings', title: 'Agency', description: 'x' }).noindex).toBe(true);
  });
});
