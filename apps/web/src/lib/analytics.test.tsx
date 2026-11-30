import { afterEach, describe, expect, it, vi } from 'vitest';
import { track } from './analytics';

afterEach(() => {
  delete window.plausible;
});

describe('track', () => {
  it('sends only the event name when the script is loaded', () => {
    window.plausible = vi.fn();
    track('quote_sent');
    expect(window.plausible).toHaveBeenCalledExactlyOnceWith('quote_sent');
  });

  it('does nothing when analytics is not set up', () => {
    expect(() => track('quote_sent')).not.toThrow();
  });
});
