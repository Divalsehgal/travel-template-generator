import { afterEach, describe, expect, it, vi } from 'vitest';
import { shareUrl } from './share';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('shareUrl', () => {
  it('points at the customer page for the quote on the current origin', () => {
    vi.stubGlobal('location', { origin: 'https://parao.example' });
    expect(shareUrl('abc123')).toBe('https://parao.example/q/abc123');
  });
});
