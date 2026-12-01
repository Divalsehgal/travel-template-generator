import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * The main link of a row or card, stretched over the whole of it, so the target is the row and not a small
 * "Open" button. The container needs `relative`; other controls inside it need `relative z-10` to stay clickable.
 * Screen readers still hear one plain link, named by its own text.
 */
export function RowLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`text-inherit no-underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus ${className}`}
    >
      {children}
    </Link>
  );
}
