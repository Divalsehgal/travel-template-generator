/** A grey placeholder block. Decorative: the wrapping SkeletonList announces the loading state once. */
export function Skeleton({ width = '100%', height = 16, className = '' }: { width?: number | string; height?: number | string; className?: string }) {
  // eslint-disable-next-line no-restricted-syntax -- the caller sizes each placeholder to the thing it stands in for
  return <span className={`block animate-pulse rounded-md bg-subtle ${className}`} style={{ width, height }} aria-hidden="true" />;
}

/** Placeholder rows for a list that is loading. One polite announcement, not one per block. */
export function SkeletonList({ rows = 3, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface" role="status" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={`row-${i + 1}`} className="flex items-center gap-4 border-t border-line px-4 py-3 first:border-t-0">
          <Skeleton width={56} height={56} />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton width="40%" height={16} />
            <Skeleton width="65%" height={12} />
          </div>
        </div>
      ))}
    </div>
  );
}

// The pieces below copy the real component's wrapper classes and use "1lh" (one line of the text style) for
// text, so a skeleton takes exactly the room the loaded content will and nothing shifts when it arrives.
const line = (width: number | string) => <Skeleton width={width} height="1lh" />;

/** Stands in for PageHeader: title, optional description line and optional action. */
export function SkeletonHeader({ description = true, action = false }: { description?: boolean; action?: boolean }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4" aria-hidden="true">
      <div>
        <h1 className="font-text text-title font-semibold tracking-tight">{line(200)}</h1>
        {description && <div className="mt-0.5 text-sm">{line(320)}</div>}
      </div>
      {action && <Skeleton width={112} height={32} />}
    </div>
  );
}

/** Stands in for StatGroup with the same cell padding and text rows as Stat. */
export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line lg:grid-flow-col lg:grid-cols-none" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={`stat-${i + 1}`} className="flex flex-col gap-1 bg-surface px-5 py-4">
          <span className="text-sm">{line('60%')}</span>
          <span className="text-xl">{line('45%')}</span>
          <span className="text-xs">{line('35%')}</span>
        </div>
      ))}
    </div>
  );
}

/** Stands in for the quotes table: a header row of 36px and body rows of 56px. */
export function SkeletonTable({ rows = 5, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div className="overflow-hidden rounded-md border border-line" role="status" aria-busy="true" aria-label={label}>
      <div className="flex h-9 items-center border-b border-line px-4">
        <Skeleton width={72} height={12} />
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={`row-${i + 1}`} className="flex h-14 items-center gap-6 border-b border-line-subtle px-4 last:border-b-0">
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton width="45%" height={14} />
            <Skeleton width="30%" height={12} />
          </div>
          <Skeleton width={96} height={14} className="max-md:hidden" />
          <Skeleton width={72} height={24} />
        </div>
      ))}
    </div>
  );
}

/** Stands in for the package grid: 16:9 image and a text block per card, in the same columns. */
export function SkeletonCards({ count = 6, label = 'Loading' }: { count?: number; label?: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-busy="true" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <div key={`card-${i + 1}`} className="overflow-hidden rounded-md border border-line bg-surface">
          <div className="aspect-video animate-pulse border-b border-line-subtle bg-subtle" />
          <div className="flex flex-col gap-2 pt-3 pr-2 pb-4 pl-4">
            <h2 className="font-text text-md font-semibold">{line('60%')}</h2>
            <p className="text-sm">{line('40%')}</p>
            <Skeleton width={104} height={32} className="mt-1" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Stands in for a form page: settings-style sections with a label and 32px field per row. */
export function SkeletonForm({ sections = 3, label = 'Loading' }: { sections?: number; label?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      {Array.from({ length: sections }, (_, i) => (
        <div key={`section-${i + 1}`} className="grid gap-4 border-t border-line py-8 first:border-t-0 first:pt-2 lg:grid-cols-3 lg:gap-8">
          <div className="flex flex-col gap-2">
            <h2 className="font-text text-md font-semibold">{line('50%')}</h2>
            <p className="text-sm">{line('80%')}</p>
          </div>
          <div className="flex flex-col gap-4 lg:col-span-2">
            {[1, 2].map((n) => (
              <div key={n} className="flex flex-col gap-1.5">
                <span className="text-sm">{line(96)}</span>
                <Skeleton height={32} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
