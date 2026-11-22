import { DEFAULT_AGENCY, type Agency, type Project, type QuoteRecord } from '@parao/quote';

export const agency = (over: Partial<Agency> = {}): Agency => ({
  ...DEFAULT_AGENCY,
  name: 'Himalayan Trails',
  phone: '+91 98765 43210',
  email: 'hi@trails.in',
  color: '#1f4d3a',
  ...over,
});

export const project = (over: Partial<Project> = {}): Project => ({
  id: 'p1',
  createdAt: '2026-11-01T00:00:00.000Z',
  title: 'Triund Weekend Trek',
  location: 'McLeodganj',
  duration: '3 Days / 2 Nights',
  price: 6500,
  itinerary: [{ title: 'Arrive', description: 'Check in.' }, { title: 'Climb' }],
  inclusions: ['Guide', 'Meals'],
  ...over,
});

export const quote = (over: Partial<QuoteRecord> = {}): QuoteRecord => ({
  id: 'q1',
  projectId: 'p1',
  number: 'Q-261122-001',
  status: 'sent',
  total: 13_125,
  createdAt: '2026-11-18T00:00:00.000Z',
  validTill: '2099-01-01T00:00:00.000Z',
  customer: { name: 'Aarav Mehta', phone: '9876543210' },
  pax: 2,
  startDate: '2026-12-12',
  rate: 6500,
  discount: 500,
  gstPct: 5,
  advancePct: 25,
  exclusions: 'Airfare',
  terms: 'Advance is non-refundable.',
  agency: agency(),
  trip: { title: 'Triund Weekend Trek', location: 'McLeodganj', duration: '3 Days / 2 Nights', itinerary: [{ title: 'Arrive' }], inclusions: ['Guide'] },
  ...over,
});
