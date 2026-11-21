'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button, EmptyState, List, ListItem, PageHeader, Row, Select, StatusPill } from '@parao/ui';
import { fmtDate, inr, whatsappLink, type QuoteRecord, type QuoteStatus } from '@parao/quote';
import QuoteDocument from '@/components/QuoteDocument';
import { useQuotes } from '@/hooks/useQuotes';
import { useQuotePrint } from '@/hooks/useQuotePrint';
import { shareUrl } from '@/lib/share';
import page from './page.module.scss';
import builder from './QuoteBuilder.module.scss';

const STATUSES: QuoteStatus[] = ['draft', 'sent', 'accepted', 'lost'];

function StatusSelect({ value, onChange }: { value: QuoteStatus; onChange: (s: QuoteStatus) => void }) {
  return (
    <Select style={{ width: 128 }} value={value} onChange={(e) => onChange(e.target.value as QuoteStatus)} aria-label="Status">
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s[0].toUpperCase() + s.slice(1)}
        </option>
      ))}
    </Select>
  );
}

export function QuotesList() {
  const { quotes, loading, update } = useQuotes();
  return (
    <main className={page.main}>
      <PageHeader title="Sent quotes" />
      {loading ? null : quotes.length === 0 ? (
        <EmptyState title="No quotes yet">Quotes you make appear here, so you can see who is still waiting for a reply.</EmptyState>
      ) : (
        <List>
          {quotes.map((q) => (
            <ListItem
              key={q.id}
              title={q.customer.name}
              meta={`${q.trip.title}  ·  ${q.number}  ·  ${fmtDate(q.createdAt)}${q.acceptedAt ? '  ·  accepted by customer' : q.viewedAt ? `  ·  opened ${fmtDate(q.viewedAt)}` : ''}`}
            >
              <Row gap={3} style={{ alignItems: 'center' }}>
                <strong>{inr(q.total)}</strong>
                <StatusSelect value={q.status} onChange={(s) => update(q.id, { status: s })} />
                <Button href={`/quotes/${q.id}`}>Open</Button>
              </Row>
            </ListItem>
          ))}
        </List>
      )}
    </main>
  );
}

export function QuoteView({ id }: { id: string }) {
  const { get, update } = useQuotes();
  const [q, setQ] = useState<QuoteRecord | null | undefined>();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    void get(id).then(setQ);
  }, [id, get]);
  const print = useQuotePrint(ref, q ?? ({ customer: {}, trip: {} } as QuoteRecord));

  if (q === undefined) return <main className={page.main}>Loading</main>;
  if (q === null)
    return (
      <main className={page.main}>
        Quote not found. <Link href="/quotes">Back</Link>
      </main>
    );

  return (
    <div className={page.wide}>
      <PageHeader
        title={
          <>
            {q.customer.name}, {q.trip.title} <StatusPill status={q.status} />
          </>
        }
      >
        <StatusSelect
          value={q.status}
          onChange={(s) => {
            void update(q.id, { status: s });
            setQ({ ...q, status: s });
          }}
        />
        <Button onClick={() => navigator.clipboard.writeText(shareUrl(q.id))}>Copy customer link</Button>
        <Button onClick={print}>Download PDF</Button>
        <Button variant="primary" href={whatsappLink(q, shareUrl(q.id))}>
          Send again on WhatsApp
        </Button>
      </PageHeader>
      <div className={builder.stage}>
        <QuoteDocument ref={ref} data={q} />
      </div>
    </div>
  );
}
