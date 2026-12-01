import type { ReactNode } from 'react';

export const Notice = ({ children }: { children: ReactNode }) => (
  <div
    className="mb-4 rounded-md border border-warning-line bg-warning-bg px-4 py-3 text-sm text-warning-fg [&_a]:font-medium [&_a]:text-inherit"
    role="status"
  >
    {children}
  </div>
);
