import type { QuoteRecord, QuoteStatus } from '../types';

export interface QuoteSummary {
  counts: Record<QuoteStatus, number>;
  /** Total value of quotes in each status, in rupees */
  value: Record<QuoteStatus, number>;
}

/** Counts and values per status, for the stat row on the quotes page. */
export function summarizeQuotes(quotes: Pick<QuoteRecord, 'status' | 'total'>[]): QuoteSummary {
  const counts: Record<QuoteStatus, number> = { draft: 0, sent: 0, accepted: 0, lost: 0 };
  const value: Record<QuoteStatus, number> = { draft: 0, sent: 0, accepted: 0, lost: 0 };
  for (const q of quotes) {
    counts[q.status]++;
    value[q.status] += q.total;
  }
  return { counts, value };
}
