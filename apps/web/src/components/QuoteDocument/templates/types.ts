import type { ReactElement, Ref } from 'react';
import type { computeTotals, QuoteData } from '@parao/quote';

/**
 * Everything a template receives. Calculations happen once, before any template runs,
 * so a template only decides layout and can not show a different number than another one.
 */
export interface TemplateProps {
  q: QuoteData;
  totals: ReturnType<typeof computeTotals>;
  /** "12 Dec to 14 Dec 2026", or "To be confirmed" */
  dates: string;
  /** Number of itinerary days */
  days: number;
  ref?: Ref<HTMLDivElement>;
}

export interface Template {
  label: string;
  Sheet: (props: TemplateProps) => ReactElement;
}
