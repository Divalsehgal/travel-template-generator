import { DEFAULT_AGENCY, type QuoteData } from '@parao/quote';
import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import FittedQuote from './index';

vi.mock('../../hooks/useFitScale', () => ({ useFitScale: () => ({ ref: { current: null }, scale: 0.5 }) }));

const data = {
  number: 'Q-1',
  createdAt: '2026-11-22T00:00:00.000Z',
  validTill: '2026-11-29T00:00:00.000Z',
  customer: { name: 'Aarav', phone: '' },
  pax: 2,
  rate: 1000,
  discount: 0,
  gstPct: 5,
  advancePct: 25,
  exclusions: '',
  terms: '',
  agency: { ...DEFAULT_AGENCY, name: 'Trails' },
  trip: { title: 'Triund Trek', itinerary: [], inclusions: [] },
} as QuoteData;

describe('FittedQuote', () => {
  it('shows the quote and gives the printable element to the print ref', () => {
    const printRef = createRef<HTMLDivElement>();
    render(<FittedQuote data={data} printRef={printRef} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Triund Trek' })).toBeInTheDocument();
    expect(printRef.current).toBeInstanceOf(HTMLDivElement);
  });

  it('scales the screen copy but never the element that is printed', () => {
    const printRef = createRef<HTMLDivElement>();
    const { container } = render(<FittedQuote data={data} printRef={printRef} />);
    const sheet = printRef.current?.parentElement as HTMLElement;
    expect(container.firstChild).toContainElement(sheet);
    expect(printRef.current?.style.zoom ?? '').toBe('');
  });
});
