import { inr, type QuoteStatus } from '@parao/quote';

const PARTS: { status: QuoteStatus; label: string; fill: string }[] = [
  { status: 'accepted', label: 'Accepted', fill: 'bg-ok-fg' },
  { status: 'sent', label: 'Sent, no reply yet', fill: 'bg-accent-fg' },
  { status: 'draft', label: 'Draft', fill: 'bg-line-strong' },
  { status: 'lost', label: 'Lost', fill: 'bg-danger-fg' },
];

/** Everything quoted, as one bar split by where each rupee stands. The one chart on the dashboard. */
export default function Pipeline({ value }: { value: Record<QuoteStatus, number> }) {
  const total = PARTS.reduce((sum, p) => sum + value[p.status], 0);
  if (total === 0) return null;
  const decided = value.accepted + value.lost;

  return (
    <section aria-labelledby="pipeline-heading" className="mb-6 rounded-md border border-line px-5 pt-4 pb-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="pipeline-heading" className="font-text text-md font-semibold">
          Pipeline
        </h2>
        {decided > 0 && (
          <span className="text-sm text-fg-subtle tabular-nums">Won {Math.round((value.accepted / decided) * 100)}% of the value decided so far</span>
        )}
      </div>
      <div className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
        {PARTS.filter((p) => value[p.status] > 0).map((p) => (
          // eslint-disable-next-line no-restricted-syntax -- each segment's width is its share of the money, known only at runtime
          <span key={p.status} className={`h-full min-w-1 ${p.fill}`} style={{ flexGrow: value[p.status] }} />
        ))}
      </div>
      <ul className="m-0 mt-4 flex list-none flex-wrap gap-x-8 gap-y-3 p-0">
        {PARTS.map((p) => (
          <li key={p.status} className="flex flex-col gap-0.5">
            <span className="flex items-center gap-2 text-xs text-fg-subtle">
              <span className={`size-2 rounded-full ${p.fill}`} aria-hidden="true" />
              {p.label}
            </span>
            <span className="text-sm font-medium tabular-nums">{inr(value[p.status])}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
