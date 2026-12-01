'use client';

import { activityFeed, followUps, inr, onboarding, quotedThisMonth, summarizeQuotes } from '@parao/quote';
import { Button, EmptyState, PageHeader, SkeletonHeader, SkeletonStats, SkeletonTable, Stat, StatGroup } from '@parao/ui';
import { useState } from 'react';
import { useAgency } from '@/hooks/useAgency';
import { useProjects } from '@/hooks/useFirestoreProjects';
import { useQuotes } from '@/hooks/useQuotes';
import { page } from '@/styles/page';
import ActivityFeed from './ActivityFeed';
import DashboardChecklist from './DashboardChecklist';
import FollowUpList from './FollowUpList';
import Pipeline from './Pipeline';
import RecentQuotes from './RecentQuotes';

export default function Dashboard() {
  const { quotes, loading: quotesLoading, error, reload } = useQuotes();
  const { projects, loading: projectsLoading } = useProjects();
  const { exists, loading: agencyLoading } = useAgency();
  const [now] = useState(() => new Date());

  if (quotesLoading || projectsLoading || agencyLoading) {
    return (
      <div className={page.main}>
        <SkeletonHeader action />
        <SkeletonStats />
        <SkeletonTable rows={4} label="Loading dashboard" />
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
      <PageHeader
        title="Dashboard"
        description={`Where your quotes stand on ${now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}.`}
      >
        <Button variant="primary" href="/packages">
          Make a quote
        </Button>
      </PageHeader>

      {!setUp && <DashboardChecklist steps={steps} />}

      <StatGroup>
        <Stat label="Waiting for a reply" value={inr(s.value.sent)} hint={`${s.counts.sent} sent`} />
        <Stat label="Accepted" value={inr(s.value.accepted)} hint={`${s.counts.accepted} quotes`} />
        <Stat label="Needs a follow-up" value={String(chase.length)} hint="Waiting 3+ days" />
        <Stat label="Quoted this month" value={inr(quotedThisMonth(quotes, now))} />
      </StatGroup>

      <Pipeline value={s.value} />

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="chase-heading" className="min-w-0 lg:col-span-2">
          <h2 id="chase-heading" className="mb-3 font-text text-md font-semibold">
            Follow up
          </h2>
          <FollowUpList items={chase} />
          {quotes.length > 0 && (
            <>
              <h2 className="mt-6 mb-3 font-text text-md font-semibold">Latest quotes</h2>
              <RecentQuotes quotes={quotes} />
            </>
          )}
        </section>
        <section aria-labelledby="activity-heading" className="min-w-0">
          <h2 id="activity-heading" className="mb-3 font-text text-md font-semibold">
            Recent activity
          </h2>
          <ActivityFeed events={activityFeed(quotes)} now={now} />
        </section>
      </div>
    </div>
  );
}
