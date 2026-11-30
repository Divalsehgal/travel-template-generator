'use client';

import { FREE_QUOTES_PER_MONTH, PRO_PRICE, allowance, fmtDate, inr } from '@parao/quote';
import { Button, Card, PageHeader, SkeletonList, useToast } from '@parao/ui';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useQuotes } from '../hooks/useQuotes';
import { useSubscription } from '../hooks/useSubscription';
import page from './page.module.scss';

export default function Billing() {
  const { user } = useAuth();
  const { sub, loading } = useSubscription();
  const { quotes, loading: quotesLoading } = useQuotes();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (loading || quotesLoading) {
    return (
      <div className={page.main}>
        <SkeletonList rows={2} label="Loading your plan" />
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
      <PageHeader title="Plan" description="What you can do today and what Pro adds." />
      <Card>
        {a.pro ? (
          <>
            <h2>Pro</h2>
            <p>Unlimited quotes.{sub?.status === 'cancelled' && ends ? ` Cancelled: stays on until ${ends}.` : ''}</p>
            {sub?.status === 'pending' && <p>Your last payment did not go through. Pro keeps working for a few days while it is retried.</p>}
          </>
        ) : (
          <>
            <h2>Free</h2>
            <p>
              {a.used} of {FREE_QUOTES_PER_MONTH} quotes made this month.
            </p>
            <p>Pro is {inr(PRO_PRICE)} a month for unlimited quotes. Cancel any time; the first 7 days are refundable.</p>
            <Button variant="primary" loading={busy} onClick={upgrade}>
              Go Pro
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
