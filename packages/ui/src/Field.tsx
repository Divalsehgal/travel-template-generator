import type { ComponentProps, ReactNode } from 'react';
import styles from './Field.module.scss';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {children}
      {hint && <span className={styles.hint}>{hint}</span>}
    </label>
  );
}

export const Input = ({ className = '', ...p }: ComponentProps<'input'>) => <input className={`${styles.control} ${className}`} {...p} />;
export const Textarea = ({ className = '', ...p }: ComponentProps<'textarea'>) => (
  <textarea className={`${styles.control} ${styles.area} ${className}`} {...p} />
);
export const Select = ({ className = '', ...p }: ComponentProps<'select'>) => <select className={`${styles.control} ${className}`} {...p} />;
