import type { QuoteData } from '@parao/quote';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useQuotePrint } from './useQuotePrint';

const useReactToPrint = vi.fn();
vi.mock('react-to-print', () => ({ useReactToPrint: (options: unknown) => useReactToPrint(options) }));

const ref = { current: null };

describe('useQuotePrint', () => {
  it('names the PDF after the customer and the trip', () => {
    renderHook(() => useQuotePrint(ref, { customer: { name: 'Aarav Mehta' }, trip: { title: 'Triund Trek' } } as QuoteData));
    expect(useReactToPrint).toHaveBeenCalledWith(expect.objectContaining({ contentRef: ref, documentTitle: 'Quote_Aarav_Mehta_Triund_Trek' }));
  });

  it('still has a sensible name before there is a quote', () => {
    renderHook(() => useQuotePrint(ref));
    expect(useReactToPrint).toHaveBeenLastCalledWith(expect.objectContaining({ documentTitle: 'Quote_Guest_Trip' }));
  });

  it('prints A4 with margins and page numbers', () => {
    renderHook(() => useQuotePrint(ref));
    const { pageStyle } = useReactToPrint.mock.lastCall?.[0] as { pageStyle: string };
    expect(pageStyle).toContain('size: A4');
    expect(pageStyle).toContain('counter(page)');
  });
});
