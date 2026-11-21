import Link from 'next/link';
import { Button, Logo } from '@parao/ui';
import styles from './SiteHeader.module.scss';

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" aria-label="Parao home">
        <Logo />
      </Link>
      <nav className={styles.nav} aria-label="Main">
        <Link href="/pricing">Pricing</Link>
        <Link href="/login">Sign in</Link>
        <Button variant="primary" href="/login">
          Start free
        </Button>
      </nav>
    </header>
  );
}
