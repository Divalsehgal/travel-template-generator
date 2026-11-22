import { describe, expect, it } from 'vitest';
import { summarizeQuotes } from './summary';

describe('summarizeQuotes', () => {
  it('is all zeros when there are no quotes', () => {
    expect(summarizeQuotes([])).toEqual({ counts: { draft: 0, sent: 0, accepted: 0, lost: 0 }, value: { draft: 0, sent: 0, accepted: 0, lost: 0 } });
  });

  it('counts and adds up the value per status', () => {
    const s = summarizeQuotes([
      { status: 'sent', total: 10_000 },
      { status: 'sent', total: 5000 },
      { status: 'accepted', total: 20_000 },
      { status: 'lost', total: 1000 },
    ]);
    expect(s.counts).toEqual({ draft: 0, sent: 2, accepted: 1, lost: 1 });
    expect(s.value.sent).toBe(15_000);
    expect(s.value.accepted).toBe(20_000);
  });
});
