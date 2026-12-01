import { timeAgo, type Activity, type ActivityKind } from '@parao/quote';
import { EmptyState, RowLink } from '@parao/ui';
import Link from 'next/link';

const VERB: Record<ActivityKind, string> = { accepted: 'accepted the quote for', opened: 'opened the quote for', made: 'was quoted for' };
const DOT: Record<ActivityKind, string> = { accepted: 'bg-ok-fg', opened: 'bg-accent-fg', made: 'bg-line-strong' };

/** What happened lately, newest first: the last eight, then a way to the rest. */
export default function ActivityFeed({ events, now }: { events: Activity[]; now: Date }) {
  if (events.length === 0) return <EmptyState title="No activity yet">Quotes you make, and what customers do with them, appear here.</EmptyState>;
  return (
    <div className="rounded-md border border-line">
      <ol className="m-0 list-none p-0">
        {events.slice(0, 8).map((e) => (
          <li
            key={`${e.quote.id}-${e.kind}`}
            className="relative flex gap-3 border-b border-line-subtle px-4 py-3 text-sm transition-colors duration-fast last:border-b-0 hover:bg-canvas"
          >
            <span className={`mt-1.75 size-1.5 flex-none rounded-full ${DOT[e.kind]}`} aria-hidden="true" />
            <div className="min-w-0">
              <RowLink href={`/quotes/${e.quote.id}`} className="text-fg-muted">
                <span className="font-medium text-fg">{e.quote.customer.name}</span> {VERB[e.kind]} {e.quote.trip.title}
              </RowLink>
              <span className="block text-xs text-fg-subtle">{timeAgo(e.at, now)}</span>
            </div>
          </li>
        ))}
      </ol>
      <Link href="/quotes" className="block border-t border-line px-4 py-2.5 text-sm text-fg-muted no-underline hover:bg-canvas hover:text-fg">
        View all quotes
      </Link>
    </div>
  );
}
