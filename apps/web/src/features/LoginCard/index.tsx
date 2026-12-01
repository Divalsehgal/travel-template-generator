'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button, Logo } from '@parao/ui';
import { useAuth } from '@/hooks/useAuth';
import { Ridges } from '@/components/marketing/Ridges';

export default function LoginCard() {
  const { user, loading, error, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !loading) router.replace('/dashboard');
  }, [user, loading, router]);

  return (
    <main id="main" className="grid min-h-dvh bg-surface lg:grid-cols-2">
      <div className="flex flex-col gap-10 p-6 sm:p-10">
        <Link href="/" aria-label="Parao home" className="self-start no-underline">
          <Logo size={26} />
        </Link>
        <div className="my-auto flex w-full max-w-90 flex-col items-start gap-4 self-center">
          <h1 className="font-text text-title font-semibold tracking-tight">Sign in to Parao</h1>
          <p className="text-sm text-fg-subtle">Send travel quotes with the itinerary, the price and a link the customer can accept.</p>
          <Button variant="primary" size="lg" className="mt-2 w-full" disabled={loading} onClick={() => signInWithGoogle().catch(() => undefined)}>
            Continue with Google
          </Button>
          {error && (
            <p className="text-sm text-danger-fg" role="alert">
              Sign in did not work. Please try again.
            </p>
          )}
          <small className="text-xs text-fg-subtle">Your quotes stay private to your account.</small>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-linear-to-b from-scene-top via-scene-mid to-scene-far lg:block" aria-hidden="true">
        <span className="absolute bottom-40 left-2/3 size-28 rounded-full bg-scene-glow" />
        <p className="absolute inset-x-12 top-16 max-w-100 font-display text-2xl/tight font-semibold text-balance text-on-scene">
          Itinerary, price with GST, and a link the customer can accept.
        </p>
        <Ridges />
      </div>
    </main>
  );
}
