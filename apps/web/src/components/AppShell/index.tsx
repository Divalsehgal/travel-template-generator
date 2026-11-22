'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button, Logo, SkipLink } from '@parao/ui';
import { useAuth } from '../../hooks/useAuth';
import styles from './styles.module.scss';

const LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/packages', label: 'Packages' },
  { href: '/quotes', label: 'Sent quotes' },
  { href: '/settings', label: 'Agency' },
];

/** The signed-in frame: sends visitors without a session to /login, otherwise shows the nav. */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) return <div className={styles.splash} aria-busy="true" />;

  return (
    <div className={styles.app}>
      <SkipLink />
      <header className={styles.nav}>
        <Link href="/dashboard" aria-label="Parao dashboard">
          <Logo />
        </Link>
        <nav className={styles.links} aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Button variant="ghost" onClick={() => signOut()}>
          Sign out
        </Button>
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        {children}
      </main>
    </div>
  );
}
