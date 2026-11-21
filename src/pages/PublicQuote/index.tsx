import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import QuoteDocument from '../../components/QuoteDocument';
import { useQuotePrint } from '../../hooks/useQuotePrint';
import { computeTotals, fmtDate, inr, type QuoteRecord } from '../../types/quote';
import ui from '../../styles/ui.module.scss';
import styles from '../Quote/styles.module.scss';

/** What the customer sees from the link. No sign-in, and nothing of the agent's other data. */
export default function PublicQuote() {
  const { id } = useParams();
  const [q, setQ] = useState<QuoteRecord | null | undefined>();
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const print = useQuotePrint(ref, q ?? ({ customer: {}, trip: {} } as QuoteRecord));

  useEffect(() => {
    if (!id) return;
    const r = doc(db, 'publicQuotes', id);
    getDoc(r).then(async snap => {
      if (!snap.exists()) return setQ(null);
      const data = { ...(snap.data() as QuoteRecord), id };
      if (!data.viewedAt) {
        const viewedAt = new Date().toISOString();
        await updateDoc(r, { viewedAt }).catch(() => {}); // the agent sees "viewed"; a failure must not block the customer
        data.viewedAt = viewedAt;
      }
      setQ(data);
    }).catch(() => setQ(null));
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

  if (q === undefined) return <div className={ui.app}><main className={ui.main}>Loading</main></div>;
  if (q === null) return <div className={ui.app}><main className={ui.main}>This quote link is not valid.</main></div>;

  const expired = new Date(q.validTill) < new Date();
  const total = computeTotals(q);

  return (
    <div className={ui.app}>
      <div className={ui.wide}>
        <div className={ui.head}>
          <div>
            <h1>{q.trip.title}</h1>
            <span className={ui.muted}>{q.agency.name}  ·  {inr(total.total)} for {q.pax}  ·  valid till {fmtDate(q.validTill)}</span>
          </div>
          <div className={ui.row} style={{ gap: 8 }}>
            <button className={ui.btn} onClick={print}>Download PDF</button>
            {q.acceptedAt ? (
              <span className={ui.btn} aria-live="polite">Accepted on {fmtDate(q.acceptedAt)}</span>
            ) : (
              <button className={ui.btnPrimary} disabled={busy || expired} onClick={accept}>
                {expired ? 'Quote expired' : 'Accept this quote'}
              </button>
            )}
          </div>
        </div>
        {q.acceptedAt && (
          <div className={ui.notice}>Thank you. {q.agency.name} will contact you about the advance of {inr(total.advance)}.</div>
        )}
        <div className={styles.stage}><QuoteDocument ref={ref} data={q} /></div>
      </div>
    </div>
  );
}
