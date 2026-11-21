import { describe, expect, it } from 'vitest';
import { fmtDate, inr, lines } from './format';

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
