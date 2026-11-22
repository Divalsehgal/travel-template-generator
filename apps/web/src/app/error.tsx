'use client';

import { useEffect } from 'react';
import { Button, EmptyState } from '@parao/ui';
import styles from './status.module.scss';

/** The last safety net: any unexpected failure shows this instead of a blank screen. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Unhandled error:', error);
  }, [error]);

  return (
    <main id="main" className={styles.page}>
      <EmptyState
        title="Something went wrong"
        actions={
          <Button variant="primary" onClick={reset}>
            Try again
          </Button>
        }
      >
        Your data is safe. Try again, and if it keeps happening, reload the page.
      </EmptyState>
    </main>
  );
}
