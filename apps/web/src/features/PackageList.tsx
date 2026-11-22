'use client';

import { DEMO_AGENCY, DEMO_PACKAGES, demoQuotes, type Project } from '@parao/quote';
import { Button, ConfirmDialog, EmptyState, Notice, PageHeader, SkeletonList, useToast } from '@parao/ui';
import Link from 'next/link';
import { useState } from 'react';
import { useAgency } from '../hooks/useAgency';
import { useProjects } from '../hooks/useFirestoreProjects';
import { useQuotes } from '../hooks/useQuotes';
import PackageCard from './PackageCard';
import styles from './PackageList.module.scss';
import page from './page.module.scss';

export default function PackageList() {
  const { projects, loading, error, reload, deleteProject, addProject } = useProjects();
  const { exists, loading: agencyLoading, save: saveAgency } = useAgency();
  const { add: addQuote } = useQuotes();
  const toast = useToast();
  const [seeding, setSeeding] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);

  // Fills a fictional agency, three trips (3, 7 and 12 days) and quotes in every status, for trying the app.
  const loadDemo = async () => {
    setSeeding(true);
    try {
      if (!exists) await saveAgency(DEMO_AGENCY);
      const created = [];
      for (const p of DEMO_PACKAGES) created.push(await addProject(p));
      for (const q of demoQuotes(created.map((p) => p.id))) await addQuote(q);
      toast('Demo data loaded', 'success');
    } catch {
      toast('Could not load the demo data. Please try again.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const confirmDelete = async (target: Project) => {
    setPendingDelete(null);
    try {
      await deleteProject(target.id);
      toast(`Deleted "${target.title || 'Untitled package'}"`, 'success');
    } catch {
      toast('Could not delete the package. Please try again.', 'error');
    }
  };

  const demoButton = (
    <Button loading={seeding} onClick={loadDemo}>
      {seeding ? 'Loading demo' : 'Load demo data'}
    </Button>
  );

  return (
    <div className={page.main}>
      {!agencyLoading && !exists && (
        <Notice>
          Add your agency name, contact and terms once, and every quote uses them. <Link href="/settings">Set up agency</Link>
        </Notice>
      )}
      <PageHeader title="Packages" description="The trips you quote often. Make a quote from any of them in a minute.">
        {demoButton}
        <Button variant="primary" href="/packages/new">
          New package
        </Button>
      </PageHeader>

      {loading ? (
        <SkeletonList rows={3} label="Loading packages" />
      ) : error ? (
        <EmptyState
          title="Could not load your packages"
          actions={
            <Button variant="primary" onClick={reload}>
              Try again
            </Button>
          }
        >
          Check your connection. Nothing has been lost.
        </EmptyState>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No packages yet"
          actions={
            <>
              <Button variant="primary" href="/packages/new">
                Add your first package
              </Button>
              {demoButton}
            </>
          }
        >
          A package is a trip you quote often: the days, what is included and a price per person.
        </EmptyState>
      ) : (
        <div className={styles.grid}>
          {projects.map((p) => (
            <PackageCard key={p.id} project={p} onDelete={setPendingDelete} />
          ))}
        </div>
      )}

      {pendingDelete && (
        <ConfirmDialog
          open
          title="Delete this package?"
          confirmLabel="Delete package"
          onConfirm={() => confirmDelete(pendingDelete)}
          onCancel={() => setPendingDelete(null)}
        >
          {pendingDelete.title || 'This package'} will be removed. Quotes you have already sent are not affected.
        </ConfirmDialog>
      )}
    </div>
  );
}
