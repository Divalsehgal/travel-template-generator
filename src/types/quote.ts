import type { Project } from './project';

/** Set once per agency; printed on every quote. */
export interface Agency {
  name: string;
  logo?: string;
  color: string;
  phone: string;
  email: string;
  website: string;
  gstin?: string;
  gstPct: number;
  advancePct: number;
  validDays: number;
  /** One item per line */
  exclusions: string;
  /** One item per line */
  terms: string;
}

export const DEFAULT_AGENCY: Agency = {
  name: '',
  color: '#1f4d3a',
  phone: '',
  email: '',
  website: '',
  gstPct: 5,
  advancePct: 25,
  validDays: 7,
  exclusions: 'Travel to the starting point\nPersonal expenses and tips\nAnything not listed under included',
  terms: 'Rates are per person on a sharing basis.\nThe slot is held once the advance is received.\nThe advance is non-refundable within 15 days of departure.',
};

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'lost';

/** Everything the printed quote needs, so a saved quote renders the same forever. */
export interface QuoteData {
  number: string;
  createdAt: string;
  validTill: string;
  customer: { name: string; phone: string };
  pax: number;
  /** YYYY-MM-DD */
  startDate?: string;
  rate: number;
  discount: number;
  gstPct: number;
  advancePct: number;
  exclusions: string;
  terms: string;
  agency: Agency;
  trip: Pick<Project, 'title' | 'location' | 'duration' | 'image' | 'itinerary' | 'inclusions'>;
}

export interface QuoteRecord extends QuoteData {
  id: string;
  projectId: string;
  status: QuoteStatus;
  total: number;
  /** Set when the customer opens or accepts the shared link */
  viewedAt?: string;
  acceptedAt?: string;
}

export function computeTotals(q: Pick<QuoteData, 'rate' | 'pax' | 'discount' | 'gstPct' | 'advancePct'>) {
  const subtotal = q.rate * q.pax;
  const taxable = Math.max(subtotal - q.discount, 0);
  const gst = (taxable * q.gstPct) / 100;
  const total = taxable + gst;
  return { subtotal, gst, total, advance: (total * q.advancePct) / 100 };
}

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const lines = (s: string) => s.split('\n').map(l => l.trim()).filter(Boolean);

/** "5 Days / 4 Nights" gives 5; falls back to the itinerary length. */
export const dayCount = (q: Pick<QuoteData, 'trip'>) =>
  parseInt(q.trip.duration ?? '', 10) || q.trip.itinerary.length || 1;

export function endDate(q: QuoteData): Date | null {
  if (!q.startDate) return null;
  const d = new Date(q.startDate + 'T00:00:00');
  d.setDate(d.getDate() + dayCount(q) - 1);
  return d;
}

export const shareUrl = (id: string) => `${window.location.origin}/q/${id}`;

export function whatsappLink(q: QuoteData, url: string): string {
  const t = computeTotals(q);
  const digits = q.customer.phone.replace(/\D/g, '');
  const to = digits.length === 10 ? '91' + digits : digits;
  const text =
    `Hi ${q.customer.name}, here is your quote for ${q.trip.title}` +
    `${q.startDate ? ` starting ${fmtDate(q.startDate + 'T00:00:00')}` : ''}.\n` +
    `${q.pax} traveller${q.pax > 1 ? 's' : ''}: ${inr(t.total)} including GST\n` +
    `Pay ${inr(t.advance)} to hold your slot. Valid till ${fmtDate(q.validTill)}.\n` +
    `View and accept: ${url}\n` +
    `${q.agency.name} ${q.agency.phone}`;
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}
