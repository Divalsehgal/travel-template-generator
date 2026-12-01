import { describe, expect, it } from 'vitest';
import { fmtDate, inr, lines, timeAgo } from './format';

describe('inr', () => {
  it('uses Indian digit grouping', () => {
    expect(inr(333_900)).toBe('₹3,33,900');
    expect(inr(13_125)).toBe('₹13,125');
  });

  it('rounds to whole rupees', () => {
    expect(inr(3412.5)).toBe('₹3,413');
  });
});

describe('fmtDate', () => {
  it('writes day, short month and year', () => {
    expect(fmtDate('2026-12-12T00:00:00')).toBe('12 Dec 2026');
  });

  it('accepts a Date', () => {
    expect(fmtDate(new Date(2027, 0, 5))).toBe('5 Jan 2027');
  });
});

describe('lines', () => {
  it('trims each line and drops blank ones', () => {
    expect(lines('  one \n\n two\n   \nthree')).toEqual(['one', 'two', 'three']);
  });

  it('returns an empty list for empty text', () => {
    expect(lines('')).toEqual([]);
  });
});

describe('timeAgo', () => {
  const now = new Date('2026-11-22T12:00:00.000Z');
  const before = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const MIN = 60_000;

  it.each([
    [30_000, 'just now'],
    [5 * MIN, '5 min ago'],
    [60 * MIN, '1 hour ago'],
    [3 * 60 * MIN, '3 hours ago'],
    [24 * 60 * MIN, 'yesterday'],
    [4 * 24 * 60 * MIN, '4 days ago'],
  ])('writes %i ms ago as %j', (ms, text) => {
    expect(timeAgo(before(ms), now)).toBe(text);
  });

  it('falls back to the date after a week', () => {
    expect(timeAgo(before(10 * 24 * 60 * MIN), now)).toBe('12 Nov 2026');
  });
});
