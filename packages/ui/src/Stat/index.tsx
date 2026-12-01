import type { ReactNode } from 'react';

/** Key figures in one container, split by hairlines. Two across on a phone, four on a wide screen. */
export function StatGroup({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line lg:grid-flow-col lg:grid-cols-none">{children}</div>
  );
}

/** A label, one big figure and an optional line of context. Nothing else: no sparklines, no icons. */
export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 bg-surface px-5 py-4">
      <span className="text-sm text-fg-muted">{label}</span>
      <strong className="truncate text-xl font-normal tracking-tight tabular-nums">{value}</strong>
      {hint && <span className="text-xs text-fg-subtle">{hint}</span>}
    </div>
  );
}
