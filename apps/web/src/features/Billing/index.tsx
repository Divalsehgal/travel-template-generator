'use client';

import { FREE_QUOTES_PER_MONTH, PRO_PRICE, allowance, fmtDate, inr } from '@parao/quote';
import { Button, PageHeader, SkeletonHeader, SkeletonTable, useToast } from '@parao/ui';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuotes } from '@/hooks/useQuotes';
import { useSubscription } from '@/hooks/useSubscription';
import { page } from '@/styles/page';

export default function Billing() {
  const { user } = useAuth();
  const { sub, loading } = useSubscription();
  const { quotes, loading: quotesLoading } = useQuotes();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (loading || quotesLoading) {
    return (
      <div className={page.main}>
        <SkeletonHeader />
        <SkeletonTable rows={2} label="Loading your plan" />
      </div>
    );
  }

  const a = allowance(sub, quotes, new Date());
  const ends = sub?.currentEnd ? fmtDate(new Date(sub.currentEnd * 1000).toISOString()) : null;

  const upgrade = async () => {
    setBusy(true);
    try {
      const token = await user?.getIdToken();
      const res = await fetch('/api/billing/subscribe/', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      const { url } = (await res.json()) as { url?: string };
      if (!res.ok || !url) throw new Error('refused');
      globalThis.location.assign(url);
    } catch {
      toast('Could not start the payment. Try again in a minute.', 'error');
      setBusy(false);
    }
  };

  return (
    <div className={page.main}>
      <PageHeader title="Plan and billing" description="What you can do today and what Pro adds." />
      <section className="flex flex-col gap-4 rounded-md border border-line p-5" aria-label="Current plan">
        {a.pro ? (
          <>
            <div className="flex items-center gap-2">
              <h2 className="font-text text-md font-semibold">Pro</h2>
              <span className="inline-flex h-5 items-center rounded-full bg-ok-bg px-2 text-xs font-medium text-ok-fg">Current plan</span>
            </div>
            <p className="text-sm text-fg-muted">Unlimited quotes.{sub?.status === 'cancelled' && ends ? ` Cancelled: stays on until ${ends}.` : ''}</p>
            {sub?.status === 'pending' && (
              <p className="text-sm text-warning-fg">Your last payment did not go through. Pro keeps working for a few days while it is retried.</p>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <h2 className="font-text text-md font-semibold">Free</h2>
              <span className="inline-flex h-5 items-center rounded-full bg-subtle px-2 text-xs font-medium text-fg-muted">Current plan</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-sm">
                {a.used} of {FREE_QUOTES_PER_MONTH} quotes made this month.
              </p>
              {a.used >= FREE_QUOTES_PER_MONTH && <p className="text-sm text-warning-fg">All free quotes are used for this month. Go Pro to keep quoting.</p>}
              <progress
                className="h-1.5 w-full appearance-none overflow-hidden rounded-full border-0 bg-subtle [&::-moz-progress-bar]:bg-accent-fg [&::-webkit-progress-bar]:bg-subtle [&::-webkit-progress-value]:bg-accent-fg"
                value={Math.min(a.used, FREE_QUOTES_PER_MONTH)}
                max={FREE_QUOTES_PER_MONTH}
                aria-label="Free quotes used this month"
              />
              <div className="flex justify-between text-xs text-fg-subtle tabular-nums" aria-hidden="true">
                <span>0</span>
                <span>{FREE_QUOTES_PER_MONTH} free a month</span>
              </div>
            </div>
          </>
        )}
      </section>
      {!a.pro && (
        <section className="mt-6 flex flex-wrap items-end justify-between gap-6 rounded-md border border-line p-5">
          <div className="flex max-w-120 flex-col gap-2">
            <h2 className="font-text text-md font-semibold">Pro</h2>
            <p className="text-xl tracking-tight tabular-nums">
              {inr(PRO_PRICE)} <span className="text-sm text-fg-subtle">a month, GST extra</span>
            </p>
            <p className="text-sm text-fg-muted">Pro is {inr(PRO_PRICE)} a month for unlimited quotes. Cancel any time; the first 7 days are refundable.</p>
          </div>
          <Button variant="primary" loading={busy} onClick={upgrade}>
            Go Pro
          </Button>
        </section>
      )}
    </div>
  );
}
