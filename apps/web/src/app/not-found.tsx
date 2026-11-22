import { Button, EmptyState } from '@parao/ui';
import styles from './status.module.scss';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main id="main" className={styles.page}>
      <EmptyState
        title="This page does not exist"
        actions={
          <Button variant="primary" href="/">
            Back to home
          </Button>
        }
      >
        The link may be old, or the address mistyped.
      </EmptyState>
    </main>
  );
}
