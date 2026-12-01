export type Status = 'draft' | 'sent' | 'accepted' | 'lost';

const LABEL: Record<Status, string> = { draft: 'Draft', sent: 'Sent', accepted: 'Accepted', lost: 'Lost' };
const TONE: Record<Status, string> = {
  draft: 'bg-subtle text-fg-muted',
  sent: 'bg-accent-subtle text-accent-fg',
  accepted: 'bg-ok-bg text-ok-fg',
  lost: 'bg-danger-bg text-danger-fg',
};

export function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-xs font-medium ${TONE[status]}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {LABEL[status]}
    </span>
  );
}
