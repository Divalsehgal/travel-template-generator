import { describe, expect, it } from 'vitest';
import { SITE_FAQ } from './faq';
import { llmsFullTxt, llmsTxt } from './llms';
import { SITE_URL } from './site';

describe('llms.txt', () => {
  it('starts with the product name and description, then links the pages', () => {
    const txt = llmsTxt();
    expect(txt.startsWith('# Parao\n\n> ')).toBe(true);
    expect(txt).toContain(`- [Home](${SITE_URL})`);
    expect(txt).toContain(`- [Pricing](${SITE_URL}pricing/)`);
  });
});

describe('llms-full.txt', () => {
  it('adds the full FAQ text to the short version', () => {
    const txt = llmsFullTxt();
    expect(txt).toContain(llmsTxt());
    for (const f of SITE_FAQ) {
      expect(txt).toContain(`### ${f.q}`);
      expect(txt).toContain(f.a);
    }
  });
});
