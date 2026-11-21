import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Shell from '../../components/Shell';
import QuoteDocument from '../../components/QuoteDocument';
import { useQuotePrint } from '../../hooks/useQuotePrint';
import { useQuotes } from '../../hooks/useQuotes';
import { fmtDate, inr, shareUrl, whatsappLink, type QuoteRecord, type QuoteStatus } from '../../types/quote';
import ui from '../../styles/ui.module.scss';
import styles from '../Quote/styles.module.scss';

const STATUSES: QuoteStatus[] = ['draft', 'sent', 'accepted', 'lost'];

function StatusSelect({ value, onChange }: { value: QuoteStatus; onChange: (s: QuoteStatus) => void }) {
  return (
    <select className={ui.btn} value={value} onChange={e => onChange(e.target.value as QuoteStatus)} aria-label="Status">
      {STATUSES.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
    </select>
  );
}

export function QuotesList() {
  const { quotes, loading, update } = useQuotes();
  return (
    <Shell>
      <main className={ui.main}>
        <div className={ui.head}><h1>Sent quotes</h1></div>
        {loading ? null : quotes.length === 0 ? (
          <div className={`${ui.card} ${ui.empty}`}>Quotes you make appear here, so you can see who is still waiting for a reply.</div>
        ) : (
          <ul className={ui.list}>
            {quotes.map(q => (
              <li key={q.id}>
                <div className={ui.grow}>
                  <strong>{q.customer.name}</strong>
                  <span>{q.trip.title}  ·  {q.number}  ·  {fmtDate(q.createdAt)}{q.acceptedAt ? '  ·  accepted by customer' : q.viewedAt ? `  ·  opened ${fmtDate(q.viewedAt)}` : ''}</span>
                </div>
                <span className={ui.num}>{inr(q.total)}</span>
                <StatusSelect value={q.status} onChange={s => update(q.id, { status: s })} />
                <Link to={`/quotes/${q.id}`} className={ui.btn}>Open</Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </Shell>
  );
}

export function QuoteView() {
  const { qid } = useParams();
  const { get, update } = useQuotes();
  const [q, setQ] = useState<QuoteRecord | null | undefined>();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (qid) get(qid).then(setQ); }, [qid, get]);
  const print = useQuotePrint(ref, q ?? ({ customer: {}, trip: {} } as QuoteRecord));

  if (q === undefined) return <Shell><main className={ui.main}>Loading</main></Shell>;
  if (q === null) return <Shell><main className={ui.main}>Quote not found. <Link to="/quotes">Back</Link></main></Shell>;

  return (
    <Shell>
      <div className={ui.wide}>
        <div className={ui.head}>
          <h1>{q.customer.name}, {q.trip.title}</h1>
          <div className={ui.row} style={{ gap: 8 }}>
            <StatusSelect value={q.status} onChange={s => { update(q.id, { status: s }); setQ({ ...q, status: s }); }} />
            <button className={ui.btn} onClick={() => navigator.clipboard.writeText(shareUrl(q.id))}>Copy customer link</button>
            <button className={ui.btn} onClick={print}>Download PDF</button>
            <a className={ui.btnPrimary} href={whatsappLink(q, shareUrl(q.id))} target="_blank" rel="noreferrer">Send again on WhatsApp</a>
          </div>
        </div>
        <div className={styles.stage}><QuoteDocument ref={ref} data={q} /></div>
      </div>
    </Shell>
  );
}
