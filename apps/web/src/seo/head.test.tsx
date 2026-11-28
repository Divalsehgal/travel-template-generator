import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { JsonLd, toMetadata } from './head';
import { pageMeta } from './meta';
import { SITE_URL } from './site';

describe('toMetadata', () => {
  it('sets canonical, Open Graph and Twitter tags from the page meta', () => {
    const meta = toMetadata(pageMeta({ path: '/pricing', title: 'Pricing', description: 'Free during early access.' }));
    expect(meta.title).toEqual({ absolute: 'Pricing | Parao' });
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}pricing/`);
    expect(meta.openGraph).toMatchObject({ url: `${SITE_URL}pricing/`, siteName: 'Parao', title: 'Pricing | Parao' });
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image', images: [`${SITE_URL}og.png`] });
    expect(meta.openGraph).toMatchObject({ images: [{ url: `${SITE_URL}og.png`, width: 1200, height: 630 }] });
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it('tells search engines to skip private pages', () => {
    expect(toMetadata(pageMeta({ path: '/quotes', title: 'Quotes', description: 'x' })).robots).toEqual({ index: false, follow: false });
  });
});

describe('JsonLd', () => {
  it('renders one JSON-LD script with the data in it', () => {
    const { container } = render(<JsonLd data={{ '@type': 'Thing', name: 'x' }} />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(script?.innerHTML ?? '')).toEqual({ '@type': 'Thing', name: 'x' });
  });

  it('can not be broken out of by closing the script tag in the data', () => {
    const { container } = render(<JsonLd data={{ name: '</script><b>' }} />);
    expect(container.querySelectorAll('script')).toHaveLength(1);
    expect(container.querySelector('b')).toBeNull();
  });
});
