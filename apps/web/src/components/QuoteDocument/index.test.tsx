import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENCY, type QuoteData } from '@parao/quote';
import QuoteDocument from './index';
import { getTemplate, TEMPLATES } from './templates';

const quote = (over: Partial<QuoteData> = {}): QuoteData => ({
  number: 'Q-261122-001',
  createdAt: '2026-11-22T00:00:00.000Z',
  validTill: '2026-11-29T00:00:00.000Z',
  customer: { name: 'Aarav Mehta', phone: '9876543210' },
  pax: 2,
  startDate: '2026-12-12',
  rate: 6500,
  discount: 500,
  gstPct: 5,
  advancePct: 25,
  exclusions: 'Airfare\nTips',
  terms: 'Rates are per person.\nAdvance is non-refundable.',
  agency: { ...DEFAULT_AGENCY, name: 'Himalayan Trails', phone: '+91 98765', email: 'hi@x.in', website: 'x.in', gstin: '02ABCDE1234F1Z5', color: '#1f4d3a' },
  trip: {
    title: 'Triund Trek',
    location: 'McLeodganj',
    duration: '3 Days / 2 Nights',
    itinerary: [{ title: 'Arrive', description: 'Check in.' }, { title: 'Climb' }, { title: 'Return', description: 'Descend.' }],
    inclusions: ['Guide', 'Meals'],
  },
  ...over,
});

describe('QuoteDocument', () => {
  it('shows the trip, the customer and the quote number', () => {
    render(<QuoteDocument data={quote()} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Triund Trek' })).toBeInTheDocument();
    expect(screen.getByText('Aarav Mehta')).toBeInTheDocument();
    expect(screen.getByText('Quotation Q-261122-001')).toBeInTheDocument();
  });

  it('works out the price: subtotal, discount, GST, total and advance', () => {
    render(<QuoteDocument data={quote()} />);
    const price = screen.getByText('Total').closest('table') as HTMLElement;
    expect(within(price).getByText('₹13,000')).toBeInTheDocument();
    expect(within(price).getByText('− ₹500')).toBeInTheDocument();
    expect(within(price).getByText('₹625')).toBeInTheDocument();
    expect(within(price).getByText('₹13,125')).toBeInTheDocument();
    expect(within(price).getByText('₹3,281')).toBeInTheDocument();
  });

  it('leaves the discount row out when there is no discount', () => {
    render(<QuoteDocument data={quote({ discount: 0 })} />);
    expect(screen.queryByText('Discount')).not.toBeInTheDocument();
  });

  it('numbers each itinerary day and shows descriptions where they exist', () => {
    render(<QuoteDocument data={quote()} />);
    expect(screen.getByText('Itinerary · 3 days')).toBeInTheDocument();
    expect(screen.getByText('Day 3')).toBeInTheDocument();
    expect(screen.getByText('Check in.')).toBeInTheDocument();
  });

  it('lists what is included, what is not, and the terms', () => {
    render(<QuoteDocument data={quote()} />);
    expect(screen.getByText('Guide')).toBeInTheDocument();
    expect(screen.getByText('Airfare')).toBeInTheDocument();
    expect(screen.getByText('Advance is non-refundable.')).toBeInTheDocument();
  });

  it('repeats the agency contact and GSTIN in the footer', () => {
    render(<QuoteDocument data={quote()} />);
    expect(screen.getByText('+91 98765 · hi@x.in · x.in · GSTIN 02ABCDE1234F1Z5')).toBeInTheDocument();
  });

  it('shows the date range when there is a start date, and "To be confirmed" when there is not', () => {
    const { unmount } = render(<QuoteDocument data={quote()} />);
    expect(screen.getByText('12 Dec to 14 Dec 2026')).toBeInTheDocument();
    unmount();
    render(<QuoteDocument data={quote({ startDate: undefined })} />);
    expect(screen.getByText('To be confirmed')).toBeInTheDocument();
  });

  it('uses the singular for one traveller and one day', () => {
    render(<QuoteDocument data={quote({ pax: 1, trip: { title: 'T', itinerary: [], inclusions: [] } })} />);
    expect(screen.getByText(/× 1 traveller$/)).toBeInTheDocument();
    expect(screen.getByText('Itinerary · 1 day')).toBeInTheDocument();
  });

  it('only draws the cover and logo images it was given', () => {
    const { container, unmount } = render(<QuoteDocument data={quote()} />);
    expect(container.querySelectorAll('img')).toHaveLength(0);
    unmount();
    const withImages = render(
      <QuoteDocument
        data={quote({ agency: { ...DEFAULT_AGENCY, name: 'A', logo: 'https://x/logo.png' }, trip: { ...quote().trip, image: 'https://x/cover.jpg' } })}
      />,
    );
    expect(withImages.container.querySelectorAll('img')).toHaveLength(2);
  });

  it("colours the document with the agency's own brand colour", () => {
    const { container } = render(<QuoteDocument data={quote()} />);
    expect((container.firstChild as HTMLElement).style.getPropertyValue('--accent')).toBe('#1f4d3a');
  });
});

// The contract every template must keep: same data in, every field out. A new template is covered by adding it to TEMPLATES.
describe.each(Object.entries(TEMPLATES))('template "%s"', (id) => {
  it('shows every field of the quote', () => {
    render(
      <QuoteDocument
        data={quote({ template: id, agency: { ...quote().agency, logo: 'https://x/logo.png' }, trip: { ...quote().trip, image: 'https://x/cover.jpg' } })}
      />,
    );
    const shown = [
      'Quotation Q-261122-001',
      'Himalayan Trails',
      'Triund Trek',
      'McLeodganj · 3 Days / 2 Nights',
      'Aarav Mehta',
      '2',
      '12 Dec to 14 Dec 2026',
      '29 Nov 2026',
      '₹13,000',
      '− ₹500',
      'GST 5%',
      '₹625',
      '₹13,125',
      '₹3,281',
      'Itinerary · 3 days',
      'Day 1',
      'Arrive',
      'Check in.',
      'Return',
      'Guide',
      'Meals',
      'Airfare',
      'Tips',
      'Rates are per person.',
      'Advance is non-refundable.',
      '+91 98765 · hi@x.in · x.in · GSTIN 02ABCDE1234F1Z5',
    ];
    for (const text of shown) expect(screen.queryAllByText(text)).not.toHaveLength(0);
    expect(document.querySelectorAll('img')).toHaveLength(2);
  });
});

describe.each(Object.keys(TEMPLATES))('template "%s" with a sparse quote', (id) => {
  it('leaves out what is missing and singularises one traveller', () => {
    const sparse = quote({
      template: id,
      pax: 1,
      discount: 0,
      startDate: undefined,
      customer: { name: '', phone: '' },
      agency: { ...DEFAULT_AGENCY, name: 'A' },
      trip: { title: 'T', itinerary: [{ title: 'Only day' }], inclusions: [] },
    });
    render(<QuoteDocument data={sparse} />);
    expect(screen.queryByText('Discount')).not.toBeInTheDocument();
    expect(screen.getByText('Your group')).toBeInTheDocument();
    expect(screen.getByText('To be confirmed')).toBeInTheDocument();
    expect(screen.getByText('Itinerary · 1 day')).toBeInTheDocument();
    expect(document.querySelectorAll('img')).toHaveLength(0);
  });
});

it('falls back to the default template for an unknown or missing id', () => {
  expect(getTemplate('removed-later')).toBe(getTemplate());
  expect(getTemplate('toString')).toBe(getTemplate());
});
