import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENCY } from '../agency';
import { computeTotals } from '../calc';
import { DEMO_AGENCY, DEMO_PACKAGES, demoQuotes } from './demo';

describe('demo data', () => {
  it('has a priced package for each trip length used in print testing', () => {
    expect(DEMO_PACKAGES.map((p) => p.itinerary.length)).toEqual([3, 7, 12]);
    for (const p of DEMO_PACKAGES) expect(p.price).toBeGreaterThan(0);
  });

  it('keeps the default terms on the demo agency', () => {
    expect(DEMO_AGENCY.terms).toBe(DEFAULT_AGENCY.terms);
    expect(DEMO_AGENCY.name).not.toBe('');
  });

  it('makes one quote per status, with totals that match the maths', () => {
    const quotes = demoQuotes(['a', 'b', 'c']);
    expect(quotes.map((q) => q.status).sort()).toEqual(['accepted', 'draft', 'lost', 'sent']);
    for (const q of quotes) expect(q.total).toBe(computeTotals(q).total);
  });

  it('points each quote at the package it was made from', () => {
    const quotes = demoQuotes(['a', 'b', 'c']);
    expect(quotes[1]?.projectId).toBe('b');
    expect(quotes[1]?.trip.title).toBe(DEMO_PACKAGES[1]?.title);
  });
});
