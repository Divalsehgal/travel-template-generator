import { describe, expect, it } from 'vitest';
import { activityFeed, followUps, onboarding, quotedThisMonth } from './dashboard';
import type { QuoteRecord } from '../types';

const NOW = new Date('2026-11-22T12:00:00.000Z');
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();

const quote = (over: Partial<QuoteRecord> & { id: string }): QuoteRecord =>
  ({ customer: { name: over.id, phone: '' }, status: 'sent', total: 1000, createdAt: daysAgo(0), ...over }) as QuoteRecord;

describe('followUps', () => {
  it('lists sent, unaccepted quotes that have waited long enough, longest first', () => {
    const list = followUps(
      [quote({ id: 'a', createdAt: daysAgo(4) }), quote({ id: 'b', createdAt: daysAgo(9) }), quote({ id: 'c', createdAt: daysAgo(1) })],
      NOW,
    );
    expect(list.map((f) => [f.quote.id, f.daysWaiting])).toEqual([
      ['b', 9],
      ['a', 4],
    ]);
  });

  it('skips drafts, accepted and lost quotes, and ones the customer already accepted', () => {
    const list = followUps(
      [
        quote({ id: 'd', status: 'draft', createdAt: daysAgo(9) }),
        quote({ id: 'e', status: 'accepted', createdAt: daysAgo(9) }),
        quote({ id: 'f', status: 'lost', createdAt: daysAgo(9) }),
        quote({ id: 'g', acceptedAt: daysAgo(1), createdAt: daysAgo(9) }),
      ],
      NOW,
    );
    expect(list).toEqual([]);
  });

  it('uses the wait threshold it is given', () => {
    expect(followUps([quote({ id: 'a', createdAt: daysAgo(2) })], NOW, 2)).toHaveLength(1);
    expect(followUps([quote({ id: 'a', createdAt: daysAgo(2) })], NOW, 3)).toHaveLength(0);
  });
});

describe('activityFeed', () => {
  it('turns made, opened and accepted into events, newest first', () => {
    const feed = activityFeed([
      quote({ id: 'a', createdAt: daysAgo(5), viewedAt: daysAgo(4), acceptedAt: daysAgo(3) }),
      quote({ id: 'b', createdAt: daysAgo(1) }),
    ]);
    expect(feed.map((e) => [e.quote.id, e.kind])).toEqual([
      ['b', 'made'],
      ['a', 'accepted'],
      ['a', 'opened'],
      ['a', 'made'],
    ]);
  });

  it('keeps only the most recent events', () => {
    const many = Array.from({ length: 10 }, (_, i) => quote({ id: `q${i}`, createdAt: daysAgo(i) }));
    expect(activityFeed(many, 3)).toHaveLength(3);
    expect(activityFeed(many)).toHaveLength(8);
  });

  it('is empty without quotes', () => {
    expect(activityFeed([])).toEqual([]);
  });
});

describe('quotedThisMonth', () => {
  it('adds up only the quotes made in the current calendar month', () => {
    expect(
      quotedThisMonth(
        [
          quote({ id: 'a', total: 100, createdAt: daysAgo(2) }),
          quote({ id: 'b', total: 50, createdAt: daysAgo(10) }),
          quote({ id: 'c', total: 999, createdAt: daysAgo(40) }),
        ],
        NOW,
      ),
    ).toBe(150);
  });

  it('does not count the same month of another year', () => {
    expect(quotedThisMonth([quote({ id: 'a', total: 100, createdAt: '2025-11-10T00:00:00.000Z' })], NOW)).toBe(0);
  });
});

describe('onboarding', () => {
  it('marks each first step done once it has something to show for it', () => {
    expect(onboarding({ hasAgency: true, packages: 0, quotes: 0 })).toEqual({ agency: true, package: false, quote: false });
    expect(onboarding({ hasAgency: false, packages: 2, quotes: 1 })).toEqual({ agency: false, package: true, quote: true });
  });
});
