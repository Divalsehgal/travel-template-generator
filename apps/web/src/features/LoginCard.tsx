'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button, Logo } from '@parao/ui';
import { useAuth } from '@/hooks/useAuth';
import styles from './LoginCard.module.scss';

export default function LoginCard() {
  const { user, loading, error, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !loading) router.replace('/dashboard');
  }, [user, loading, router]);

  return (
    <main id="main" className={styles.page}>
      <div className={styles.card}>
        <Link href="/" aria-label="Parao home">
          <Logo size={32} />
        </Link>
        <h1>Sign in</h1>
        <p>Send travel quotes with the itinerary, the price and a link the customer can accept.</p>
        <Button variant="primary" size="lg" disabled={loading} onClick={() => signInWithGoogle().catch(() => undefined)}>
          Continue with Google
        </Button>
        {error && (
          <p className={styles.error} role="alert">
            Sign in did not work. Please try again.
          </p>
        )}
        <small>Your quotes stay private to your account.</small>
      </div>
    </main>
  );
}
