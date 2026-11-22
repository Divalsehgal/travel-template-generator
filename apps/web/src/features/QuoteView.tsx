'use client';

import { whatsappLink, type QuoteRecord, type QuoteStatus } from '@parao/quote';
import { Button, EmptyState, PageHeader, Skeleton, StatusPill, useToast } from '@parao/ui';
import { useEffect, useRef, useState } from 'react';
import { shareUrl } from '@/lib/share';
import FittedQuote from '../components/FittedQuote';
import { useQuotePrint } from '../hooks/useQuotePrint';
import { useQuotes } from '../hooks/useQuotes';
import page from './page.module.scss';
import { QuoteStatusSelect } from './QuoteStatusSelect';

type Loaded = { state: 'loading' } | { state: 'missing' } | { state: 'failed' } | { state: 'ready'; quote: QuoteRecord };

export default function QuoteView({ id }: { id: string }) {
  const { get, update } = useQuotes();
  const toast = useToast();
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' });
  const ref = useRef<HTMLDivElement>(null);
  const quote = loaded.state === 'ready' ? loaded.quote : undefined;
  const print = useQuotePrint(ref, quote);

  useEffect(() => {
    let live = true;
    get(id)
      .then((q) => live && setLoaded(q ? { state: 'ready', quote: q } : { state: 'missing' }))
      .catch(() => live && setLoaded({ state: 'failed' }));
    return () => {
      live = false;
    };
  }, [id, get]);

  if (loaded.state === 'loading')
    return (
      <div className={page.wide}>
        <Skeleton width={320} height={32} />
      </div>
    );
  if (!quote) {
    const failed = loaded.state === 'failed';
    return (
      <div className={page.main}>
        <EmptyState
          title={failed ? 'Could not load this quote' : 'Quote not found'}
          actions={
            <Button variant="primary" href="/quotes">
              Back to quotes
            </Button>
          }
        >
          {failed ? 'Check your connection and try again.' : 'It may have been removed, or the link is wrong.'}
        </EmptyState>
      </div>
    );
  }

  const setStatus = async (status: QuoteStatus) => {
    try {
      await update(quote.id, { status });
      setLoaded({ state: 'ready', quote: { ...quote, status } });
      toast(`Marked as ${status}`, 'success');
    } catch {
      toast('Could not change the status. Please try again.', 'error');
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(quote.id));
      toast('Customer link copied', 'success');
    } catch {
      toast('Could not copy the link. Select it from the address of the customer page instead.', 'error');
    }
  };

  return (
    <div className={page.wide}>
      <PageHeader
        title={
          <>
            {quote.customer.name}, {quote.trip.title}
          </>
        }
        description={<StatusPill status={quote.status} />}
      >
        <QuoteStatusSelect value={quote.status} onChange={setStatus} />
        <Button onClick={copyLink}>Copy customer link</Button>
        <Button href={`/q/${quote.id}?preview=1`}>View as customer</Button>
        <Button onClick={print}>Download PDF</Button>
        <Button variant="primary" external href={whatsappLink(quote, shareUrl(quote.id))}>
          Send again on WhatsApp
        </Button>
      </PageHeader>
      <FittedQuote data={quote} printRef={ref} />
    </div>
  );
}
