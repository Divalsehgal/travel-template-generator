import type { ReactNode } from 'react';
import { Card } from '../Card';

export function EmptyState({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <h2 className="text-lg">{title}</h2>
      {children && <p className="max-w-110 text-fg-subtle">{children}</p>}
      {actions && <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div>}
    </Card>
  );
}
