import { computeTotals } from './calc';
import { fmtDate, inr } from './format';
import type { QuoteData } from './types';

/** A wa.me link with the quote message ready. Ten-digit Indian numbers get the 91 prefix. */
export function whatsappLink(q: QuoteData, url: string): string {
  const t = computeTotals(q);
  const digits = q.customer.phone.replaceAll(/\D/g, '');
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
