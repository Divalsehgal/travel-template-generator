import { computeTotals } from '../calc';
import { fmtDate, inr } from '../format';
import type { Agency, QuoteData } from '../types';

/** Ten-digit Indian numbers get the 91 prefix; anything longer is taken as already international. */
const waNumber = (phone: string) => {
  const digits = phone.replaceAll(/\D/g, '');
  return digits.length === 10 ? '91' + digits : digits;
};

const waLink = (phone: string, text: string) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;

/** A wa.me link with the quote message ready. */
export function whatsappLink(q: QuoteData, url: string): string {
  const t = computeTotals(q);
  const text =
    `Hi ${q.customer.name}, here is your quote for ${q.trip.title}` +
    `${q.startDate ? ` starting ${fmtDate(q.startDate + 'T00:00:00')}` : ''}.\n` +
    `${q.pax} traveller${q.pax > 1 ? 's' : ''}: ${inr(t.total)} including GST\n` +
    `Pay ${inr(t.advance)} to hold your slot. Valid till ${fmtDate(q.validTill)}.\n` +
    `View and accept: ${url}\n` +
    `${q.agency.name} ${q.agency.phone}`;
  return waLink(q.customer.phone, text);
}

/** A gentle chaser for a quote that has gone quiet. */
export function whatsappNudgeLink(q: QuoteData, url: string): string {
  return waLink(
    q.customer.phone,
    `Hi ${q.customer.name}, just checking in on the quote for ${q.trip.title}. Any questions? You can view and accept it here: ${url}\n${q.agency.name}`,
  );
}

/** The customer's way to reach the agency about a quote, from the customer page. */
export function agencyWhatsappLink(agency: Pick<Agency, 'phone' | 'name'>, tripTitle: string): string {
  return waLink(agency.phone, `Hi ${agency.name}, I have a question about the quote for ${tripTitle}.`);
}

/** tel: link, digits only (plus a leading +) so dialers accept it */
export const telLink = (phone: string) => `tel:${phone.trim().startsWith('+') ? '+' : ''}${phone.replaceAll(/\D/g, '')}`;
