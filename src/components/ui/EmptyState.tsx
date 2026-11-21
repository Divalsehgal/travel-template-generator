import type { ReactNode } from 'react';
import { Card } from './Card';
import styles from './EmptyState.module.scss';

export function EmptyState({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <Card className={styles.empty}>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </Card>
  );
}
