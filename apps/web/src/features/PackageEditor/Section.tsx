import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** A titled part of the form, marked with an icon so a long form is easy to scan. */
export default function Section({ Icon, title, hint, children }: { Icon: LucideIcon; title: string; hint: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-md bg-accent-subtle text-accent-fg">
          <Icon size={18} />
        </span>
        <div>
          <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
          <p className="text-sm text-fg-muted">{hint}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
