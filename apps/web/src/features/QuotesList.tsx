'use client';

import { fmtDate, inr, summarizeQuotes, type QuoteRecord, type QuoteStatus } from '@parao/quote';
import { Button, EmptyState, List, ListItem, PageHeader, Row, SkeletonList, Stat, StatusPill, useToast } from '@parao/ui';
import { useState } from 'react';
import { useQuotes } from '../hooks/useQuotes';
import page from './page.module.scss';
import styles from './QuotesList.module.scss';
import { QuoteStatusSelect } from './QuoteStatusSelect';

type Filter = 'all' | QuoteStatus;
const FILTERS: Filter[] = ['all', 'draft', 'sent', 'accepted', 'lost'];

/** "opened 22 Nov 2026", "accepted by customer", or nothing yet */
export function quoteActivity(q: Pick<QuoteRecord, 'acceptedAt' | 'viewedAt'>): string {
  if (q.acceptedAt) return '  ·  accepted by customer';
  return q.viewedAt ? `  ·  opened ${fmtDate(q.viewedAt)}` : '';
}

export default function QuotesList() {
  const { quotes, loading, error, reload, update } = useQuotes();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>('all');

  const setStatus = async (q: QuoteRecord, status: QuoteStatus) => {
    try {
      await update(q.id, { status });
      toast(`${q.customer.name} marked as ${status}`, 'success');
    } catch {
      toast('Could not change the status. Please try again.', 'error');
    }
  };

  if (loading)
    return (
      <Frame>
        <SkeletonList rows={4} label="Loading quotes" />
      </Frame>
    );
  if (error) {
    return (
      <Frame>
        <EmptyState
          title="Could not load your quotes"
          actions={
            <Button variant="primary" onClick={reload}>
              Try again
            </Button>
          }
        >
          Check your connection. Nothing has been lost.
        </EmptyState>
      </Frame>
    );
  }
  if (quotes.length === 0) {
    return (
      <Frame>
        <EmptyState
          title="No quotes yet"
          actions={
            <Button variant="primary" href="/packages">
              Pick a package
            </Button>
          }
        >
          Quotes you make appear here, so you can see who is still waiting for a reply.
        </EmptyState>
      </Frame>
    );
  }

  const s = summarizeQuotes(quotes);
  const shown = filter === 'all' ? quotes : quotes.filter((q) => q.status === filter);

  return (
    <Frame>
      <div className={styles.stats}>
        <Stat label="Waiting for a reply" value={inr(s.value.sent)} hint={`${s.counts.sent} sent`} />
        <Stat label="Accepted" value={inr(s.value.accepted)} hint={`${s.counts.accepted} quotes`} />
        <Stat label="Quoted in total" value={inr(Object.values(s.value).reduce((a, b) => a + b, 0))} hint={`${quotes.length} quotes`} />
      </div>

      <div className={styles.filters} role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <Button key={f} variant={filter === f ? 'primary' : 'secondary'} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === 'all' ? `All ${quotes.length}` : `${f[0]?.toUpperCase()}${f.slice(1)} ${s.counts[f]}`}
          </Button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState title={`No ${filter} quotes`}>Change the filter to see the others.</EmptyState>
      ) : (
        <List>
          {shown.map((q) => (
            <ListItem key={q.id} title={q.customer.name} meta={`${q.trip.title}  ·  ${q.number}  ·  ${fmtDate(q.createdAt)}${quoteActivity(q)}`}>
              <Row gap={3} style={{ alignItems: 'center' }}>
                <strong>{inr(q.total)}</strong>
                <StatusPill status={q.status} />
                <QuoteStatusSelect value={q.status} label={`Status for ${q.customer.name}`} onChange={(next) => setStatus(q, next)} />
                <Button href={`/quotes/${q.id}`}>Open</Button>
              </Row>
            </ListItem>
          ))}
        </List>
      )}
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className={page.main}>
      <PageHeader title="Sent quotes" description="Who has been quoted, and who has replied." />
      {children}
    </div>
  );
}
