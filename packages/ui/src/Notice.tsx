import type { ReactNode } from 'react';
import styles from './Notice.module.scss';

export const Notice = ({ children }: { children: ReactNode }) => (
  <div className={styles.notice} role="status">
    {children}
  </div>
);
