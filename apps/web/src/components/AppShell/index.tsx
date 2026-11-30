'use client';

import { Button, Logo, SkipLink } from '@parao/ui';
import { CreditCard, FileText, LayoutDashboard, PackageOpen, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import styles from './styles.module.scss';

const LINKS = [
  { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/packages', label: 'Packages', Icon: PackageOpen },
  { href: '/quotes', label: 'Sent quotes', Icon: FileText },
  { href: '/settings', label: 'Agency', Icon: Settings },
  { href: '/billing', label: 'Plan', Icon: CreditCard },
];

/** The signed-in frame: sends visitors without a session to /login, otherwise a left sidebar and the page. */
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
      <div className={styles.sidebar}>
        <Link href="/dashboard" aria-label="Parao dashboard" className={styles.brand}>
          <Logo />
        </Link>
        <nav className={styles.links} aria-label="Main">
          {LINKS.map(({ href, label, Icon }) => (
            <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <Button variant="ghost" className={styles.signOut} onClick={() => signOut()}>
          Sign out
        </Button>
      </div>
      <main id="main" tabIndex={-1} className={styles.main}>
        {children}
      </main>
    </div>
  );
}
