import { describe, expect, it } from 'vitest';
import { computeTotals, dayCount, endDate } from './calc';
import type { QuoteData } from '../types';

const base = { rate: 6500, pax: 2, discount: 0, gstPct: 5, advancePct: 25 };
const trip = (duration: string | undefined, days: number): QuoteData['trip'] => ({
  title: 'T',
  duration,
  itinerary: Array.from({ length: days }, () => ({ title: 'd' })),
  inclusions: [],
});

describe('computeTotals', () => {
  it('multiplies rate by travellers, adds GST and takes the advance from the total', () => {
    expect(computeTotals(base)).toEqual({ subtotal: 13_000, gst: 650, total: 13_650, advance: 3412.5 });
  });

  it('applies the discount before GST', () => {
    const t = computeTotals({ ...base, discount: 500 });
    expect(t.total).toBe(13_125);
    expect(t.gst).toBe(625);
  });

  it('never goes below zero when the discount exceeds the subtotal', () => {
    expect(computeTotals({ ...base, discount: 99_999 })).toMatchObject({ total: 0, gst: 0, advance: 0 });
  });
});

describe('dayCount', () => {
  it('reads the leading number of the duration text', () => {
    expect(dayCount({ trip: trip('5 Days / 4 Nights', 3) })).toBe(5);
  });

  it('falls back to the itinerary length, then to one day', () => {
    expect(dayCount({ trip: trip('weekend', 3) })).toBe(3);
    expect(dayCount({ trip: trip(undefined, 0) })).toBe(1);
  });
});

describe('endDate', () => {
  it('is null without a start date', () => {
    expect(endDate({ trip: trip('3 Days', 3) })).toBeNull();
  });

  it('is the last day of the trip, counting the start day', () => {
    const end = endDate({ startDate: '2026-12-12', trip: trip('3 Days / 2 Nights', 3) });
    expect(end?.getDate()).toBe(14);
    expect(end?.getMonth()).toBe(11);
  });
});
