'use client';

import { activityFeed, followUps, inr, onboarding, quotedThisMonth, summarizeQuotes } from '@parao/quote';
import { Button, EmptyState, PageHeader, Skeleton, SkeletonList, Stat } from '@parao/ui';
import { useState } from 'react';
import { useAgency } from '../hooks/useAgency';
import { useProjects } from '../hooks/useFirestoreProjects';
import { useQuotes } from '../hooks/useQuotes';
import ActivityFeed from './ActivityFeed';
import styles from './Dashboard.module.scss';
import DashboardChecklist from './DashboardChecklist';
import FollowUpList from './FollowUpList';
import page from './page.module.scss';

export default function Dashboard() {
  const { quotes, loading: quotesLoading, error, reload } = useQuotes();
  const { projects, loading: projectsLoading } = useProjects();
  const { exists, loading: agencyLoading } = useAgency();
  const [now] = useState(() => new Date());

  if (quotesLoading || projectsLoading || agencyLoading) {
    return (
      <div className={page.main}>
        <Skeleton width={200} height={32} />
        <div className={styles.stats}>
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} height={92} />
          ))}
        </div>
        <SkeletonList rows={3} label="Loading dashboard" />
      </div>
    );
  }
  if (error) {
    return (
      <div className={page.main}>
        <EmptyState
          title="Could not load your dashboard"
          actions={
            <Button variant="primary" onClick={reload}>
              Try again
            </Button>
          }
        >
          Check your connection. Nothing has been lost.
        </EmptyState>
      </div>
    );
  }

  const steps = onboarding({ hasAgency: exists, packages: projects.length, quotes: quotes.length });
  const setUp = steps.agency && steps.package && steps.quote;
  const s = summarizeQuotes(quotes);
  const chase = followUps(quotes, now);

  return (
    <div className={page.main}>
      <PageHeader title="Dashboard" description="Where your quotes stand today.">
        <Button href="/packages/new">New package</Button>
        <Button variant="primary" href="/packages">
          Make a quote
        </Button>
      </PageHeader>

      {!setUp && <DashboardChecklist steps={steps} />}

      <div className={styles.stats}>
        <Stat label="Waiting for a reply" value={inr(s.value.sent)} hint={`${s.counts.sent} sent`} />
        <Stat label="Accepted" value={inr(s.value.accepted)} hint={`${s.counts.accepted} quotes`} />
        <Stat label="Needs a follow-up" value={String(chase.length)} hint="Waiting 3+ days" />
        <Stat label="Quoted this month" value={inr(quotedThisMonth(quotes, now))} />
      </div>

      <div className={styles.columns}>
        <section aria-labelledby="chase-heading">
          <h2 id="chase-heading">Follow up</h2>
          <FollowUpList items={chase} />
        </section>
        <section aria-labelledby="activity-heading">
          <h2 id="activity-heading">Recent activity</h2>
          <ActivityFeed events={activityFeed(quotes)} now={now} />
        </section>
      </div>
    </div>
  );
}
