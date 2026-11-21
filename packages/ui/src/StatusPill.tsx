import styles from './StatusPill.module.scss';

export type Status = 'draft' | 'sent' | 'accepted' | 'lost';

const LABEL: Record<Status, string> = { draft: 'Draft', sent: 'Sent', accepted: 'Accepted', lost: 'Lost' };

export function StatusPill({ status }: { status: Status }) {
  return <span className={`${styles.pill} ${styles[status]}`}>{LABEL[status]}</span>;
}
