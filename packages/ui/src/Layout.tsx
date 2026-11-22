import type { ComponentProps, ReactNode } from 'react';
import styles from './Layout.module.scss';

export const Stack = ({ gap = 4, style, ...p }: { gap?: number } & ComponentProps<'div'>) => (
  <div className={styles.stack} style={{ gap: `var(--s-${gap})`, ...style }} {...p} />
);

export const Row = ({ gap = 3, style, ...p }: { gap?: number } & ComponentProps<'div'>) => (
  <div className={styles.row} style={{ gap: `var(--s-${gap})`, ...style }} {...p} />
);

/** Title (and an optional line of context) on the left, actions on the right. */
export function PageHeader({ title, description, children }: { title: ReactNode; description?: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.header}>
      <div>
        <h1>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}
