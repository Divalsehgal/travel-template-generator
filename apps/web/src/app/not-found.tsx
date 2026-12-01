import { Button, EmptyState } from '@parao/ui';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-screen place-items-center p-6">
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
