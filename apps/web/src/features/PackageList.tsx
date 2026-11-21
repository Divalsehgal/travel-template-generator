'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, EmptyState, List, ListItem, Notice, PageHeader, Row, Thumb } from '@parao/ui';
import { DEMO_AGENCY, DEMO_PACKAGES, demoQuotes, inr } from '@parao/quote';
import { useProjects } from '@/hooks/useFirestoreProjects';
import { useAgency } from '@/hooks/useAgency';
import { useQuotes } from '@/hooks/useQuotes';
import page from './page.module.scss';

export default function PackageList() {
  const { projects, loading, deleteProject, addProject } = useProjects();
  const { exists, loading: agencyLoading, save: saveAgency } = useAgency();
  const { add: addQuote } = useQuotes();
  const [seeding, setSeeding] = useState(false);

  // Fills a fictional agency, three trips (3, 7 and 12 days) and quotes in every status, for trying the app.
  const loadDemo = async () => {
    setSeeding(true);
    try {
      if (!exists) await saveAgency(DEMO_AGENCY);
      const created = [];
      for (const p of DEMO_PACKAGES) created.push(await addProject(p));
      for (const q of demoQuotes(created.map((p) => p.id))) await addQuote(q);
    } finally {
      setSeeding(false);
    }
  };

  const remove = (id: string, title: string) => {
    if (confirm(`Delete "${title}"? Quotes already sent are not affected.`)) void deleteProject(id);
  };

  const demoButton = (
    <Button disabled={seeding} onClick={loadDemo}>
      {seeding ? 'Loading demo' : 'Load demo data'}
    </Button>
  );

  return (
    <main className={page.main}>
      {!agencyLoading && !exists && (
        <Notice>
          Add your agency name, contact and terms once, and every quote uses them. <Link href="/settings">Set up agency</Link>
        </Notice>
      )}
      <PageHeader title="Packages">
        {demoButton}
        <Button variant="primary" href="/packages/new">
          New package
        </Button>
      </PageHeader>

      {loading ? null : projects.length === 0 ? (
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
        <List>
          {projects.map((p) => (
            <ListItem
              key={p.id}
              thumb={<Thumb src={p.image} />}
              title={p.title || 'Untitled package'}
              meta={[p.duration, p.price ? `${inr(p.price)} per person` : null].filter(Boolean).join('  ·  ')}
            >
              <Row gap={2}>
                <Button variant="ghost" onClick={() => remove(p.id, p.title)}>
                  Delete
                </Button>
                <Button href={`/packages/${p.id}/edit`}>Edit</Button>
                <Button variant="primary" href={`/packages/${p.id}/quote`}>
                  Make a quote
                </Button>
              </Row>
            </ListItem>
          ))}
        </List>
      )}
    </main>
  );
}
