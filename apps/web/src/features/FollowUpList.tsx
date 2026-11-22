import { inr, whatsappNudgeLink, type FollowUp } from '@parao/quote';
import { Button, EmptyState, List, ListItem } from '@parao/ui';
import { shareUrl } from '@/lib/share';

/** Sent quotes that have gone quiet, with a one-click WhatsApp nudge. */
export default function FollowUpList({ items }: { items: FollowUp[] }) {
  if (items.length === 0) {
    return <EmptyState title="Nothing to chase">Quotes that have waited three days without a reply show up here.</EmptyState>;
  }
  return (
    <List>
      {items.slice(0, 5).map(({ quote: q, daysWaiting }) => (
        <ListItem key={q.id} title={q.customer.name} meta={`${q.trip.title}  ·  ${inr(q.total)}  ·  waiting ${daysWaiting} days`}>
          <Button href={`/quotes/${q.id}`}>Open</Button>
          <Button variant="primary" external href={whatsappNudgeLink(q, shareUrl(q.id))} aria-label={`Nudge ${q.customer.name} on WhatsApp`}>
            Nudge
          </Button>
        </ListItem>
      ))}
    </List>
  );
}
