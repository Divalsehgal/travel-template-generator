import type { QuoteRecord } from '../types';

export const PRO_PRICE = 799;
export const FREE_QUOTES_PER_MONTH = 5;
/** How long Pro keeps working after a renewal payment fails, so a late card does not lock anyone out mid-enquiry. */
const GRACE_DAYS = 3;

/** What the payment provider last told us. Written only by the server, never by the browser. */
export interface Subscription {
  status: 'created' | 'authenticated' | 'active' | 'pending' | 'halted' | 'cancelled' | 'completed' | 'paused' | 'expired';
  /** End of the paid period, in unix seconds */
  currentEnd?: number;
}

export function isPro(sub: Subscription | null, now: Date): boolean {
  if (!sub) return false;
  const t = now.getTime() / 1000;
  const end = sub.currentEnd ?? 0;
  if (sub.status === 'active') return true;
  if (sub.status === 'cancelled') return t < end; // cancelled keeps what was paid for
  if (sub.status === 'pending') return t < end + GRACE_DAYS * 86_400;
  return false;
}

export interface Allowance {
  pro: boolean;
  used: number;
  limit: number | null;
  allowed: boolean;
}

/** Whether another quote may be made this calendar month. Pro has no limit. */
export function allowance(sub: Subscription | null, quotes: Pick<QuoteRecord, 'createdAt'>[], now: Date): Allowance {
  if (isPro(sub, now)) return { pro: true, used: 0, limit: null, allowed: true };
  const used = quotes.filter((q) => {
    const d = new Date(q.createdAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;
  return { pro: false, used, limit: FREE_QUOTES_PER_MONTH, allowed: used < FREE_QUOTES_PER_MONTH };
}
