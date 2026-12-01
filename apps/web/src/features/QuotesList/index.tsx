'use client';

import { fmtDate, inr, summarizeQuotes, type QuoteRecord, type QuoteStatus } from '@parao/quote';
import { Button, EmptyState, PageHeader, RowLink, SkeletonStats, SkeletonTable, Stat, StatGroup, useToast } from '@parao/ui';
import { useState } from 'react';
import { useQuotes } from '@/hooks/useQuotes';
import { page } from '@/styles/page';
import { QuoteStatusMenu } from '@/components/QuoteStatusMenu';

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
        <SkeletonStats count={3} />
        <SkeletonTable rows={6} label="Loading quotes" />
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
      <StatGroup>
        <Stat label="Waiting for a reply" value={inr(s.value.sent)} hint={`${s.counts.sent} sent`} />
        <Stat label="Accepted" value={inr(s.value.accepted)} hint={`${s.counts.accepted} quotes`} />
        <Stat label="Quoted in total" value={inr(Object.values(s.value).reduce((a, b) => a + b, 0))} hint={`${quotes.length} quotes`} />
      </StatGroup>

      <div className="mb-4 flex gap-6 border-b border-line" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className="-mb-px flex h-9 cursor-pointer items-center gap-1.5 border-0 border-b-2 border-transparent bg-transparent px-0 text-sm text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-focus aria-pressed:border-fg aria-pressed:font-medium aria-pressed:text-fg"
          >
            {f === 'all' ? 'All' : `${f[0]?.toUpperCase()}${f.slice(1)}`}
            <span className="text-xs text-fg-subtle tabular-nums">{f === 'all' ? quotes.length : s.counts[f]}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState title={`No ${filter} quotes`}>Change the filter to see the others.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-fg-subtle">
                <th scope="col" className="h-9 px-4 font-normal">
                  Customer
                </th>
                <th scope="col" className="px-4 font-normal">
                  Trip
                </th>
                <th scope="col" className="px-4 font-normal">
                  Created
                </th>
                <th scope="col" className="px-4 font-normal">
                  Status
                </th>
                <th scope="col" className="px-4 text-right font-normal">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((q) => (
                <tr key={q.id} className="relative border-b border-line-subtle transition-colors duration-fast last:border-b-0 hover:bg-canvas">
                  <td className="h-14 px-4">
                    <RowLink href={`/quotes/${q.id}`} className="block font-medium">
                      {q.customer.name}
                    </RowLink>
                    <span className="block text-xs text-fg-subtle">
                      {q.number}
                      {quoteActivity(q)}
                    </span>
                  </td>
                  <td className="max-w-60 truncate px-4 text-fg-muted">{q.trip.title}</td>
                  <td className="px-4 whitespace-nowrap text-fg-muted tabular-nums">{fmtDate(q.createdAt)}</td>
                  <td className="px-4">
                    <QuoteStatusMenu value={q.status} label={`Status for ${q.customer.name}`} onChange={(next) => setStatus(q, next)} />
                  </td>
                  <td className="px-4 text-right font-medium whitespace-nowrap tabular-nums">{inr(q.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className={page.main}>
      <PageHeader title="Quotes" description="Who has been quoted, and who has replied." />
      {children}
    </div>
  );
}
