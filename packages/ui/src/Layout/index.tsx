import type { ComponentProps, ReactNode } from 'react';

// Whole class names, so Tailwind can see them: a gap built from a number would never be generated
const GAPS: Record<number, string> = { 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4', 5: 'gap-5', 6: 'gap-6', 8: 'gap-8', 10: 'gap-10', 12: 'gap-12' };

export const Stack = ({ gap = 4, className = '', ...p }: { gap?: number } & ComponentProps<'div'>) => (
  <div className={`flex flex-col ${GAPS[gap]} ${className}`} {...p} />
);

export const Row = ({ gap = 3, className = '', ...p }: { gap?: number } & ComponentProps<'div'>) => (
  <div className={`flex ${GAPS[gap]} *:min-w-0 ${className}`} {...p} />
);

/** Title (and an optional line of context) on the left, actions on the right. */
export function PageHeader({ title, description, children }: { title: ReactNode; description?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="font-text text-title font-semibold tracking-tight">{title}</h1>
        {description && <div className="mt-0.5 text-sm text-fg-subtle">{description}</div>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
