import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENCY } from '../agency';
import type { QuoteData } from '../types';
import { agencyWhatsappLink, telLink, whatsappLink, whatsappNudgeLink } from './whatsapp';

const quote = (over: Partial<QuoteData> = {}): QuoteData => ({
  number: 'Q-1',
  createdAt: '2026-11-22T00:00:00.000Z',
  validTill: '2026-11-29T00:00:00.000Z',
  customer: { name: 'Aarav', phone: '98765 43210' },
  pax: 2,
  rate: 6500,
  discount: 0,
  gstPct: 5,
  advancePct: 25,
  exclusions: '',
  terms: '',
  agency: { ...DEFAULT_AGENCY, name: 'Himalayan Trails', phone: '+91 98765 00000' },
  trip: { title: 'Triund Trek', itinerary: [], inclusions: [] },
  ...over,
});

const decode = (link: string) => decodeURIComponent(link.split('text=')[1] ?? '');

describe('whatsappLink', () => {
  it('prefixes ten-digit Indian numbers with 91 and ignores spaces', () => {
    expect(whatsappLink(quote(), 'https://x/q/1')).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
  });

  it('keeps longer numbers as given, digits only', () => {
    const link = whatsappLink(quote({ customer: { name: 'A', phone: '+44 7700 900123' } }), 'u');
    expect(link).toMatch(/^https:\/\/wa\.me\/447700900123\?/);
  });

  it('writes the total, the advance, the validity and the link into the message', () => {
    const text = decode(whatsappLink(quote(), 'https://x/q/1'));
    expect(text).toContain('Hi Aarav, here is your quote for Triund Trek.');
    expect(text).toContain('2 travellers: ₹13,650 including GST');
    expect(text).toContain('Pay ₹3,413 to hold your slot. Valid till 29 Nov 2026.');
    expect(text).toContain('View and accept: https://x/q/1');
    expect(text).toContain('Himalayan Trails +91 98765 00000');
  });

  it('says "starting" with the date only when there is a start date', () => {
    expect(decode(whatsappLink(quote({ startDate: '2026-12-12' }), 'u'))).toContain('starting 12 Dec 2026');
    expect(decode(whatsappLink(quote(), 'u'))).not.toContain('starting');
  });

  it('uses the singular for one traveller', () => {
    expect(decode(whatsappLink(quote({ pax: 1 }), 'u'))).toContain('1 traveller:');
  });
});

describe('whatsappNudgeLink', () => {
  it('writes a short check-in with the trip, the link and the agency name', () => {
    const link = whatsappNudgeLink(quote(), 'https://x/q/1');
    expect(link).toMatch(/^https:\/\/wa\.me\/919876543210\?/);
    const text = decode(link);
    expect(text).toContain('just checking in on the quote for Triund Trek');
    expect(text).toContain('https://x/q/1');
    expect(text).toContain('Himalayan Trails');
  });

  it('keeps longer numbers as given', () => {
    expect(whatsappNudgeLink(quote({ customer: { name: 'A', phone: '+44 7700 900123' } }), 'u')).toMatch(/^https:\/\/wa\.me\/447700900123\?/);
  });
});

describe('agencyWhatsappLink', () => {
  it('opens a chat with the agency about the trip', () => {
    const link = agencyWhatsappLink({ name: 'Himalayan Trails', phone: '98765 43210' }, 'Triund Trek');
    expect(link).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
    expect(decode(link)).toBe('Hi Himalayan Trails, I have a question about the quote for Triund Trek.');
  });
});

describe('telLink', () => {
  it('keeps digits and a leading plus, dropping spaces and brackets', () => {
    expect(telLink(' +91 (98765) 43210 ')).toBe('tel:+919876543210');
    expect(telLink('98765 43210')).toBe('tel:9876543210');
  });
});
