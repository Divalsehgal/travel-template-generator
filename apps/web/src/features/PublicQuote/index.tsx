'use client';

import { computeTotals, fmtDate, inr, type QuoteRecord } from '@parao/quote';
import { Button, EmptyState, Notice, PageHeader, Skeleton, SkeletonHeader, SkipLink } from '@parao/ui';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import FittedQuote from '@/components/FittedQuote';
import { db } from '@/config/firebase';
import { useQuotePrint } from '@/hooks/useQuotePrint';
import { page } from '@/styles/page';
import AgencyContact from '../AgencyContact';

type Loaded = { state: 'loading' } | { state: 'missing' } | { state: 'failed' } | { state: 'ready'; quote: QuoteRecord };

/** What the customer sees from the link. No sign-in, and nothing of the agent's other data. */
export default function PublicQuote({ id, preview = false }: { id: string; preview?: boolean }) {
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' });
  const [busy, setBusy] = useState(false);
  const [acceptError, setAcceptError] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const quote = loaded.state === 'ready' ? loaded.quote : undefined;
  const print = useQuotePrint(ref, quote);

  useEffect(() => {
    const r = doc(db, 'publicQuotes', id);
    let live = true;
    getDoc(r)
      .then(async (snap) => {
        if (!live) return;
        if (!snap.exists()) return setLoaded({ state: 'missing' });
        const data = { ...(snap.data() as QuoteRecord), id };
        // A preview is the agent looking at their own link: it must not count as the customer opening it
        if (!data.viewedAt && !preview) {
          const viewedAt = new Date().toISOString();
          await updateDoc(r, { viewedAt }).catch(() => undefined); // the agent sees "opened"; a failure must not block the customer
          data.viewedAt = viewedAt;
        }
        if (live) setLoaded({ state: 'ready', quote: data });
      })
      .catch(() => live && setLoaded({ state: 'failed' }));
    return () => {
      live = false;
    };
  }, [id, preview]);

  useEffect(() => {
    if (quote) document.title = `${quote.trip.title}: quote from ${quote.agency.name}`;
  }, [quote]);

  const accept = async (target: QuoteRecord) => {
    setBusy(true);
    setAcceptError(false);
    try {
      const acceptedAt = new Date().toISOString();
      await updateDoc(doc(db, 'publicQuotes', target.id), { status: 'accepted', acceptedAt });
      setLoaded({ state: 'ready', quote: { ...target, status: 'accepted', acceptedAt } });
    } catch {
      setAcceptError(true);
    } finally {
      setBusy(false);
    }
  };

  if (loaded.state === 'loading') {
    return (
      <main id="main" className={page.wide}>
        <SkeletonHeader />
        <Skeleton height={520} />
      </main>
    );
  }
  if (!quote) {
    const failed = loaded.state === 'failed';
    return (
      <main id="main" className={page.main}>
        <EmptyState title={failed ? 'Could not open this quote' : 'This quote link is not valid'}>
          {failed ? 'Check your connection and reload the page.' : 'Ask the agency to send the link again.'}
        </EmptyState>
      </main>
    );
  }

  const expired = new Date(quote.validTill) < new Date();
  const total = computeTotals(quote);

  return (
    <main id="main" className={page.wide}>
      <SkipLink />
      <PageHeader
        title={quote.trip.title}
        description={`${quote.agency.name}  ·  ${inr(total.total)} for ${quote.pax}  ·  valid till ${fmtDate(quote.validTill)}`}
      >
        <Button onClick={print}>Download PDF</Button>
        {quote.acceptedAt ? (
          <span aria-live="polite">Accepted on {fmtDate(quote.acceptedAt)}</span>
        ) : (
          <Button variant="primary" loading={busy} disabled={expired || preview} onClick={() => accept(quote)}>
            {expired ? 'Quote expired' : 'Accept this quote'}
          </Button>
        )}
      </PageHeader>
      {preview && <Notice>Preview: this is what your customer sees. Opening it here is not counted as a view, and accepting is switched off.</Notice>}
      {expired && !quote.acceptedAt && (
        <Notice>
          This quote expired on {fmtDate(quote.validTill)}. Please ask {quote.agency.name} for a new one.
        </Notice>
      )}
      {acceptError && <Notice>We could not record your acceptance. Please message the agency directly.</Notice>}
      {quote.acceptedAt && (
        <Notice>
          Thank you. {quote.agency.name} will contact you about the advance of {inr(total.advance)}.
        </Notice>
      )}
      <AgencyContact agency={quote.agency} tripTitle={quote.trip.title} />
      <FittedQuote data={quote} printRef={ref} />
    </main>
  );
}
