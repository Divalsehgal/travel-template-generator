import { cloneElement, isValidElement, useId, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import styles from './Field.module.scss';

interface FieldProps {
  label: string;
  hint?: string;
  /** Shown under the control; marks it invalid for assistive tech */
  error?: string;
  children: ReactNode;
}

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })
    : children;

  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {control}
      {hint && (
        <span id={`${id}-hint`} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className={styles.error}>
          {error}
        </span>
      )}
    </label>
  );
}

/**
 * A label for a control that is made of several parts (a photo picker with Change and Remove, say).
 * A <label> would name only the first button after it, so this is a labelled group instead.
 */
export function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={styles.field}>
      <span id={id} className={styles.label}>
        {label}
      </span>
      {children}
    </div>
  );
}

export const Input = ({ className = '', ...p }: ComponentProps<'input'>) => <input className={`${styles.control} ${className}`} {...p} />;
export const Textarea = ({ className = '', ...p }: ComponentProps<'textarea'>) => (
  <textarea className={`${styles.control} ${styles.area} ${className}`} {...p} />
);
export const Select = ({ className = '', ...p }: ComponentProps<'select'>) => <select className={`${styles.control} ${className}`} {...p} />;
