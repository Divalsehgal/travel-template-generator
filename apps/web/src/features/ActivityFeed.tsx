import { timeAgo, type Activity, type ActivityKind } from '@parao/quote';
import { EmptyState, List, ListItem } from '@parao/ui';
import Link from 'next/link';

const VERB: Record<ActivityKind, string> = { accepted: 'accepted the quote for', opened: 'opened the quote for', made: 'was quoted for' };

/** What happened lately, newest first. */
export default function ActivityFeed({ events, now }: { events: Activity[]; now: Date }) {
  if (events.length === 0) return <EmptyState title="No activity yet">Quotes you make, and what customers do with them, appear here.</EmptyState>;
  return (
    <List>
      {events.map((e) => (
        <ListItem
          key={`${e.quote.id}-${e.kind}`}
          title={<Link href={`/quotes/${e.quote.id}`}>{`${e.quote.customer.name} ${VERB[e.kind]} ${e.quote.trip.title}`}</Link>}
          meta={timeAgo(e.at, now)}
        />
      ))}
    </List>
  );
}
