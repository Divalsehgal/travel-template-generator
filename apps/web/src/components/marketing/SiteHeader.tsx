import Link from 'next/link';
import { Button, Logo } from '@parao/ui';

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-page items-center justify-between gap-4 px-6 py-5">
      <Link href="/" aria-label="Parao home">
        <Logo />
      </Link>
      <nav className="flex items-center gap-3 whitespace-nowrap sm:gap-5" aria-label="Main">
        <Link className="text-sm text-fg-muted no-underline hover:text-fg hover:underline hover:underline-offset-4" href="/pricing">
          Pricing
        </Link>
        <Link className="text-sm text-fg-muted no-underline hover:text-fg hover:underline hover:underline-offset-4" href="/login">
          Sign in
        </Link>
        <Button variant="primary" href="/login">
          Start free
        </Button>
      </nav>
    </header>
  );
}
