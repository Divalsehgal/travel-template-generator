import type React from 'react';
import { computeTotals, dayCount, endDate, fmtDate, type QuoteData } from '@parao/quote';
import { getTemplate } from './templates';

/** Works out the numbers once, then hands them to the quote's template, which only lays them out. */
export default function QuoteDocument({ data: q, ref }: { data: QuoteData; ref?: React.Ref<HTMLDivElement> }) {
  const end = endDate(q);
  const dates =
    q.startDate && end
      ? `${new Date(q.startDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} to ${fmtDate(end)}`
      : 'To be confirmed';
  const { Sheet } = getTemplate(q.template);

  return <Sheet q={q} totals={computeTotals(q)} dates={dates} days={dayCount(q)} ref={ref} />;
}
