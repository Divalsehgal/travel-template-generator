'use client';

import { useReactToPrint } from 'react-to-print';
import type { QuoteData } from '@parao/quote';

// Margins live in @page so the repeating header/footer sit inside them on every printed page.
const PAGE_STYLE = `
  @page {
    size: A4;
    margin: 12mm 14mm 16mm;
    @bottom-right { content: counter(page) " / " counter(pages); font: 8pt sans-serif; color: #777; }
  }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
`;

export const useQuotePrint = (ref: React.RefObject<HTMLDivElement | null>, q?: QuoteData) =>
  useReactToPrint({
    contentRef: ref,
    documentTitle: `Quote_${q?.customer.name || 'Guest'}_${q?.trip.title ?? 'Trip'}`.replaceAll(/\s+/g, '_'),
    pageStyle: PAGE_STYLE,
  });
