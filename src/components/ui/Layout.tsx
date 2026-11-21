import type { ComponentProps, ReactNode } from 'react';
import styles from './Layout.module.scss';

export const Stack = ({ gap = 4, style, ...p }: { gap?: number } & ComponentProps<'div'>) => (
  <div className={styles.stack} style={{ gap: `var(--s-${gap})`, ...style }} {...p} />
);

export const Row = ({ gap = 3, style, ...p }: { gap?: number } & ComponentProps<'div'>) => (
  <div className={styles.row} style={{ gap: `var(--s-${gap})`, ...style }} {...p} />
);

/** Title on the left, actions on the right. */
export function PageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.header}>
      <h1>{title}</h1>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}
