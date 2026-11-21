import type { QuoteStatus } from '@/types/quote';
import styles from './StatusPill.module.scss';

const LABEL: Record<QuoteStatus, string> = { draft: 'Draft', sent: 'Sent', accepted: 'Accepted', lost: 'Lost' };

export function StatusPill({ status }: { status: QuoteStatus }) {
  return <span className={`${styles.pill} ${styles[status]}`}>{LABEL[status]}</span>;
}
