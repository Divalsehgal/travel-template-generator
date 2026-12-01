import Link from 'next/link';
import type { ComponentProps } from 'react';

const BASE =
  'inline-flex cursor-pointer items-center justify-center gap-2 border border-transparent font-text leading-none font-medium whitespace-nowrap no-underline transition-colors duration-fast ease-standard active:translate-y-px disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40';
const SIZE = { sm: 'h-6 rounded-sm px-2 text-xs', md: 'h-8 rounded-sm px-3 text-sm', lg: 'h-12 rounded-lg px-6 text-md' } as const;
// The saffron button is for the one main action on a marketing page. Dark text, because saffron is a fill.
const VARIANT = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border-line bg-surface text-fg hover:bg-subtle',
  ghost: 'bg-transparent text-fg-muted hover:bg-subtle hover:text-fg',
  accent: 'bg-accent text-on-accent hover:bg-accent-hover',
} as const;

type Props = {
  variant?: 'primary' | 'secondary' | 'ghost' | 'accent';
  /** sm is for an action in a label row, such as Write with AI */
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  /** For a link to another site: opens in a new tab without giving that site a handle on this one */
  external?: boolean;
  /** Shows a spinner and disables the button while an action is running */
  loading?: boolean;
} & Omit<ComponentProps<'button'>, 'ref'>;

/** One component for buttons and button-looking links: pass `href` and it renders a Next link. */
export function Button({ variant = 'secondary', size = 'md', href, external = false, loading = false, className = '', children, disabled, ...rest }: Props) {
  const cls = `${BASE} ${SIZE[size]} ${VARIANT[variant]} ${className}`;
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
      {loading && <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      {children}
    </button>
  );
}
