import type { QuoteData } from '../types';

export function computeTotals(q: Pick<QuoteData, 'rate' | 'pax' | 'discount' | 'gstPct' | 'advancePct'>) {
  const subtotal = q.rate * q.pax;
  const taxable = Math.max(subtotal - q.discount, 0);
  const gst = (taxable * q.gstPct) / 100;
  const total = taxable + gst;
  return { subtotal, gst, total, advance: (total * q.advancePct) / 100 };
}

/** "5 Days / 4 Nights" gives 5; falls back to the itinerary length. */
export const dayCount = (q: Pick<QuoteData, 'trip'>) => Number.parseInt(q.trip.duration ?? '', 10) || q.trip.itinerary.length || 1;

export function endDate(q: Pick<QuoteData, 'startDate' | 'trip'>): Date | null {
  if (!q.startDate) return null;
  const d = new Date(q.startDate + 'T00:00:00');
  d.setDate(d.getDate() + dayCount(q) - 1);
  return d;
}
