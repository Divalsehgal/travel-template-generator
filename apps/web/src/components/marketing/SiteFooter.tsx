import Link from 'next/link';
import { Logo } from '@parao/ui';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-page flex-wrap justify-between gap-6 px-6 py-10">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-fg-subtle">Trip quotes, ready to send.</p>
        </div>
        <nav className="flex flex-wrap items-start gap-x-5 gap-y-2" aria-label="Footer">
          <Link className="text-sm text-fg-muted no-underline hover:text-fg hover:underline hover:underline-offset-4" href="/pricing">
            Pricing
          </Link>
          <Link className="text-sm text-fg-muted no-underline hover:text-fg hover:underline hover:underline-offset-4" href="/privacy">
            Privacy
          </Link>
          <Link className="text-sm text-fg-muted no-underline hover:text-fg hover:underline hover:underline-offset-4" href="/terms">
            Terms
          </Link>
          <Link className="text-sm text-fg-muted no-underline hover:text-fg hover:underline hover:underline-offset-4" href="/refunds">
            Refunds
          </Link>
          <Link className="text-sm text-fg-muted no-underline hover:text-fg hover:underline hover:underline-offset-4" href="/contact">
            Contact
          </Link>
          <Link className="text-sm text-fg-muted no-underline hover:text-fg hover:underline hover:underline-offset-4" href="/login">
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}
