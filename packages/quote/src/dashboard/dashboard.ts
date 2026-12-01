import type { QuoteRecord } from '../types';

const DAY = 86_400_000;

export interface FollowUp {
  quote: QuoteRecord;
  /** Whole days since the quote was made */
  daysWaiting: number;
}

/** Sent quotes nobody has accepted yet, oldest first, once they have waited at least `afterDays`. */
export function followUps(quotes: QuoteRecord[], now: Date, afterDays = 3): FollowUp[] {
  return quotes
    .filter((q) => q.status === 'sent' && !q.acceptedAt)
    .map((quote) => ({ quote, daysWaiting: Math.floor((now.getTime() - new Date(quote.createdAt).getTime()) / DAY) }))
    .filter((f) => f.daysWaiting >= afterDays)
    .sort((a, b) => b.daysWaiting - a.daysWaiting);
}

export type ActivityKind = 'accepted' | 'opened' | 'made';

export interface Activity {
  kind: ActivityKind;
  at: string;
  quote: QuoteRecord;
}

/** What happened lately, newest first: quotes made, opened by the customer, and accepted. */
export function activityFeed(quotes: QuoteRecord[], limit = 8): Activity[] {
  const events: Activity[] = quotes.flatMap((quote) => [
    { kind: 'made' as const, at: quote.createdAt, quote },
    ...(quote.viewedAt ? [{ kind: 'opened' as const, at: quote.viewedAt, quote }] : []),
    ...(quote.acceptedAt ? [{ kind: 'accepted' as const, at: quote.acceptedAt, quote }] : []),
  ]);
  return events.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, limit);
}

/** Total value of quotes made in the same calendar month as `now`. */
export function quotedThisMonth(quotes: Pick<QuoteRecord, 'createdAt' | 'total'>[], now: Date): number {
  return quotes.filter((q) => sameMonth(new Date(q.createdAt), now)).reduce((sum, q) => sum + q.total, 0);
}

const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

export interface Onboarding {
  agency: boolean;
  package: boolean;
  quote: boolean;
}

/** Which of the three first steps are done. All three done means the checklist can go away. */
export const onboarding = (state: { hasAgency: boolean; packages: number; quotes: number }): Onboarding => ({
  agency: state.hasAgency,
  package: state.packages > 0,
  quote: state.quotes > 0,
});
