import { describe, expect, it } from 'vitest';
import { escapeHtml, stripMarkdown, truncate } from './text';

describe('escapeHtml', () => {
  it('escapes the characters that matter in HTML and XML', () => {
    expect(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;');
  });
});

describe('stripMarkdown', () => {
  it('keeps link labels and drops the urls', () => {
    expect(stripMarkdown('See [pricing](https://x.com/pricing) and [faq](/faq).')).toBe('See pricing and faq.');
  });

  it('removes emphasis, code and heading marks and collapses whitespace', () => {
    expect(stripMarkdown('# Title\n\n**bold**   and `code`')).toBe('Title bold and code');
  });

  it('leaves brackets that are not links alone', () => {
    expect(stripMarkdown('a [b] c [d](e')).toBe('a [b] c [d](e');
  });

  it('handles a link at the very end of the text', () => {
    expect(stripMarkdown('see [pricing](/pricing)')).toBe('see pricing');
  });

  it('copes with an unclosed bracket', () => {
    expect(stripMarkdown('open [ never closed')).toBe('open [ never closed');
  });
});

describe('truncate', () => {
  it('returns short text untouched', () => {
    expect(truncate('short', 10)).toBe('short');
  });

  it('cuts at a word boundary and adds an ellipsis', () => {
    expect(truncate('one two three four five', 14)).toBe('one two three…');
  });

  it('cuts mid-word when there is no sensible boundary', () => {
    expect(truncate('abcdefghijklmnop', 8)).toBe('abcdefg…');
  });
});
