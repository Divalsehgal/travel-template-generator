import Link from 'next/link';
import type { ComponentProps } from 'react';
import styles from './Button.module.scss';

type Props = {
  variant?: 'primary' | 'secondary' | 'ghost' | 'accent';
  size?: 'md' | 'lg';
  href?: string;
  /** For a link to another site: opens in a new tab without giving that site a handle on this one */
  external?: boolean;
  /** Shows a spinner and disables the button while an action is running */
  loading?: boolean;
} & Omit<ComponentProps<'button'>, 'ref'>;

/** One component for buttons and button-looking links: pass `href` and it renders a Next link. */
export function Button({ variant = 'secondary', size = 'md', href, external = false, loading = false, className = '', children, disabled, ...rest }: Props) {
  const cls = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`;
  if (href) {
    return (
      <Link
        href={href}
        className={cls}
        aria-label={rest['aria-label']}
        aria-describedby={rest['aria-describedby']}
        {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      >
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  );
}
