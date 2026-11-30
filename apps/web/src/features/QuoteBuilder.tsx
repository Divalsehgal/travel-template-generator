'use client';

import { allowance, computeTotals, hasPhoneNumber, whatsappLink, type Agency, type Project, type QuoteStatus } from '@parao/quote';
import { Button, EmptyState, Notice, PageHeader, Skeleton, SkeletonList, useToast } from '@parao/ui';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { shareUrl } from '@/lib/share';
import { track } from '@/lib/analytics';
import FittedQuote from '../components/FittedQuote';
import { useAgency } from '../hooks/useAgency';
import { useProjects } from '../hooks/useFirestoreProjects';
import { useProjectLoader } from '../hooks/useProjectLoader';
import { useQuoteDraft } from '../hooks/useQuoteDraft';
import { useQuotePrint } from '../hooks/useQuotePrint';
import { useQuotes } from '../hooks/useQuotes';
import { useSubscription } from '../hooks/useSubscription';
import page from './page.module.scss';
import styles from './QuoteBuilder.module.scss';
import QuoteForm from './QuoteForm';

function Builder({ project, agency, hasAgency }: { project: Project; agency: Agency; hasAgency: boolean }) {
  const { updateProject } = useProjects();
  const { add, update, quotes } = useQuotes();
  const { sub, loading: planLoading } = useSubscription();
  const toast = useToast();
  const printRef = useRef<HTMLDivElement>(null);
  const { draft, set, data } = useQuoteDraft(project, agency);
  const [quoteId, setQuoteId] = useState<string | null>(null);
  const [busy, setBusy] = useState<'pdf' | 'whatsapp' | null>(null);
  const [attempted, setAttempted] = useState(false);
  const print = useQuotePrint(printRef, data);

  const nameError = draft.name.trim() ? undefined : 'Add the customer’s name';
  const priceError = draft.rate > 0 ? undefined : 'Add a price per person';
  const missing = nameError ?? priceError;

  // First action creates the record; later ones update it, so one quote is never saved twice.
  const persist = async (status: QuoteStatus) => {
    const patch = { ...data, projectId: project.id, total: computeTotals(data).total };
    if (quoteId) {
      await update(quoteId, status === 'sent' ? { ...patch, status } : patch);
      return quoteId;
    }
    const id = await add({ ...patch, status });
    setQuoteId(id);
    return id;
  };

  // A quote already saved can be sent again; only starting a new one counts against the free limit.
  // shortcut: enforced here in the browser only; move it to a server rule if people start working around it.
  const atLimit = !planLoading && !quoteId && !allowance(sub, quotes, new Date()).allowed;

  const run = async (kind: 'pdf' | 'whatsapp', action: () => Promise<void>) => {
    if (missing) return setAttempted(true);
    if (atLimit) return;
    setBusy(kind);
    try {
      await action();
    } catch {
      toast('Could not save the quote. Check your connection and try again.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const download = () =>
    run('pdf', async () => {
      await persist('draft');
      track('quote_downloaded');
      print();
    });

  const sendWhatsApp = () =>
    run('whatsapp', async () => {
      const w = window.open('', '_blank'); // opened first so the browser doesn't treat it as a popup
      const id = await persist('sent');
      if (w) w.location.href = whatsappLink(data, shareUrl(id));
      track('quote_sent');
      toast('Quote saved and ready to send', 'success');
    });

  const canWhatsApp = hasPhoneNumber(draft.phone);

  return (
    <div className={page.wide}>
      <PageHeader title={`Quote for ${project.title}`} description={attempted && missing ? missing : 'Fill in the enquiry; the quote updates as you type.'}>
        <Button loading={busy === 'pdf'} onClick={download}>
          Download PDF
        </Button>
        <Button
          variant="primary"
          loading={busy === 'whatsapp'}
          disabled={!canWhatsApp}
          aria-describedby={canWhatsApp ? undefined : 'whatsapp-hint'}
          onClick={sendWhatsApp}
        >
          Send on WhatsApp
        </Button>
      </PageHeader>
      {!canWhatsApp && (
        <p id="whatsapp-hint" className={styles.hint}>
          Add the customer’s WhatsApp number to send the quote.
        </p>
      )}
      {atLimit && (
        <Notice>
          You have used this month’s free quotes. <Link href="/billing">Go Pro for unlimited quotes</Link>
        </Notice>
      )}
      {!hasAgency && (
        <Notice>
          Your agency name and contact are blank on this quote. <Link href="/settings">Set up agency</Link>
        </Notice>
      )}

      <div className={styles.layout}>
        <QuoteForm
          draft={draft}
          set={set}
          packagePrice={project.price}
          nameError={attempted ? nameError : undefined}
          priceError={attempted ? priceError : undefined}
          onSavePrice={() =>
            updateProject(project.id, { price: draft.rate }).then(
              () => toast('Package price updated', 'success'),
              () => toast('Could not update the price', 'error'),
            )
          }
        />
        <FittedQuote data={data} printRef={printRef} />
      </div>
    </div>
  );
}

export default function QuoteBuilder({ id }: { id: string }) {
  const { project, isLoading, error } = useProjectLoader(id);
  const { agency, exists, loading, error: agencyError } = useAgency();

  if (isLoading || loading) {
    return (
      <div className={page.wide}>
        <Skeleton width={320} height={32} />
        <SkeletonList rows={3} label="Loading quote builder" />
      </div>
    );
  }
  if (error || agencyError || !project) {
    return (
      <div className={page.main}>
        <EmptyState
          title={error || agencyError ? 'Could not load this package' : 'Package not found'}
          actions={
            <Button variant="primary" href="/packages">
              Back to packages
            </Button>
          }
        >
          {error || agencyError ? 'Check your connection and try again.' : 'It may have been deleted.'}
        </EmptyState>
      </div>
    );
  }
  return <Builder project={project} agency={agency} hasAgency={exists} />;
}
