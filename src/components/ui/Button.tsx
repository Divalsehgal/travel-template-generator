import Link from 'next/link';
import type { ComponentProps } from 'react';
import styles from './Button.module.scss';

type Props = {
  variant?: 'primary' | 'secondary' | 'ghost' | 'accent';
  size?: 'md' | 'lg';
  href?: string;
} & Omit<ComponentProps<'button'>, 'ref'>;

/** One component for buttons and button-looking links: pass `href` and it renders a Next link. */
export function Button({ variant = 'secondary', size = 'md', href, className = '', children, ...rest }: Props) {
  const cls = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}
