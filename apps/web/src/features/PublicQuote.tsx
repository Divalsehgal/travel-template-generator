'use client';

import { useEffect, useRef, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Button, Notice, PageHeader } from '@parao/ui';
import { computeTotals, fmtDate, inr, type QuoteRecord } from '@parao/quote';
import { db } from '@/config/firebase';
import QuoteDocument from '@/components/QuoteDocument';
import { useQuotePrint } from '@/hooks/useQuotePrint';
import page from './page.module.scss';
import builder from './QuoteBuilder.module.scss';

/** What the customer sees from the link. No sign-in, and nothing of the agent's other data. */
export default function PublicQuote({ id }: { id: string }) {
  const [q, setQ] = useState<QuoteRecord | null | undefined>();
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const print = useQuotePrint(ref, q ?? ({ customer: {}, trip: {} } as QuoteRecord));

  useEffect(() => {
    const r = doc(db, 'publicQuotes', id);
    getDoc(r)
      .then(async (snap) => {
        if (!snap.exists()) return setQ(null);
        const data = { ...(snap.data() as QuoteRecord), id };
        if (!data.viewedAt) {
          const viewedAt = new Date().toISOString();
          await updateDoc(r, { viewedAt }).catch(() => undefined); // the agent sees "opened"; a failure must not block the customer
          data.viewedAt = viewedAt;
        }
        setQ(data);
      })
      .catch(() => setQ(null));
  }, [id]);

  const accept = async () => {
    if (!q) return;
    setBusy(true);
    try {
      const acceptedAt = new Date().toISOString();
      await updateDoc(doc(db, 'publicQuotes', q.id), { status: 'accepted', acceptedAt });
      setQ({ ...q, status: 'accepted', acceptedAt });
    } catch {
      alert('Could not record your acceptance. Please message the agency directly.');
    } finally {
      setBusy(false);
    }
  };

  if (q === undefined) return <main className={page.main}>Loading</main>;
  if (q === null) return <main className={page.main}>This quote link is not valid.</main>;

  const expired = new Date(q.validTill) < new Date();
  const total = computeTotals(q);

  return (
    <div className={page.wide}>
      <PageHeader title={q.trip.title}>
        <Button onClick={print}>Download PDF</Button>
        {q.acceptedAt ? (
          <span aria-live="polite">Accepted on {fmtDate(q.acceptedAt)}</span>
        ) : (
          <Button variant="primary" disabled={busy || expired} onClick={accept}>
            {expired ? 'Quote expired' : 'Accept this quote'}
          </Button>
        )}
      </PageHeader>
      <p className={page.muted}>
        {q.agency.name} · {inr(total.total)} for {q.pax} · valid till {fmtDate(q.validTill)}
      </p>
      {q.acceptedAt && (
        <Notice>
          Thank you. {q.agency.name} will contact you about the advance of {inr(total.advance)}.
        </Notice>
      )}
      <div className={builder.stage}>
        <QuoteDocument ref={ref} data={q} />
      </div>
    </div>
  );
}
