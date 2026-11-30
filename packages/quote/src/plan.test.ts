import { describe, expect, it } from 'vitest';
import { FREE_QUOTES_PER_MONTH, allowance, isPro } from './plan';

const now = new Date('2026-11-15T10:00:00Z');
const t = (days: number) => now.getTime() / 1000 + days * 86_400;

describe('isPro', () => {
  it('is false without a subscription', () => expect(isPro(null, now)).toBe(false));
  it('is true while active', () => expect(isPro({ status: 'active' }, now)).toBe(true));
  it('keeps a cancelled plan until the paid period ends', () => {
    expect(isPro({ status: 'cancelled', currentEnd: t(5) }, now)).toBe(true);
    expect(isPro({ status: 'cancelled', currentEnd: t(-1) }, now)).toBe(false);
    expect(isPro({ status: 'cancelled' }, now)).toBe(false);
  });
  it('gives a failed renewal three days of grace', () => {
    expect(isPro({ status: 'pending', currentEnd: t(-2) }, now)).toBe(true);
    expect(isPro({ status: 'pending', currentEnd: t(-4) }, now)).toBe(false);
  });
  it.each(['created', 'authenticated', 'halted', 'completed', 'paused', 'expired'] as const)('is false when %s', (status) => {
    expect(isPro({ status, currentEnd: t(30) }, now)).toBe(false);
  });
});

describe('allowance', () => {
  const made = (n: number, iso = '2026-11-02T00:00:00Z') => Array.from({ length: n }, () => ({ createdAt: iso }));

  it('allows free quotes up to the monthly limit, then stops', () => {
    expect(allowance(null, made(FREE_QUOTES_PER_MONTH - 1), now)).toEqual({ pro: false, used: 4, limit: 5, allowed: true });
    expect(allowance(null, made(FREE_QUOTES_PER_MONTH), now).allowed).toBe(false);
  });
  it('counts only this month', () => {
    expect(allowance(null, [...made(5, '2026-10-30T00:00:00Z'), ...made(2, '2025-11-02T00:00:00Z')], now).used).toBe(0);
  });
  it('has no limit on Pro', () => {
    expect(allowance({ status: 'active' }, made(50), now)).toEqual({ pro: true, used: 0, limit: null, allowed: true });
  });
});
