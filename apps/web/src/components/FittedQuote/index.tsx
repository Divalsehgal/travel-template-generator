'use client';

import type { QuoteData } from '@parao/quote';
import type { Ref } from 'react';
import { useFitScale } from '../../hooks/useFitScale';
import QuoteDocument from '../QuoteDocument';

/** The A4 sheet is 210mm = 794px wide at 96dpi */
const SHEET_WIDTH = 794;

/** The quote on screen, scaled to fit its container. The printable element itself is never scaled. */
export default function FittedQuote({ data, printRef }: { data: QuoteData; printRef: Ref<HTMLDivElement> }) {
  const { ref, scale } = useFitScale(SHEET_WIDTH);
  return (
    <div className="min-w-0 pb-6" ref={ref}>
      {/* eslint-disable-next-line no-restricted-syntax -- the scale is measured at runtime from the screen width */}
      <div className="mx-auto w-fit" style={{ zoom: scale }}>
        <QuoteDocument ref={printRef} data={data} />
      </div>
    </div>
  );
}
