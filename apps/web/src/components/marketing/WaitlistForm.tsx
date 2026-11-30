'use client';

import { useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { Button, Input } from '@parao/ui';
import { db } from '@/config/firebase';
import { track } from '@/lib/analytics';
import styles from './WaitlistForm.module.scss';

/** Pre-sell: counts how many agents want Pro before any billing code is written. */
export function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('busy');
    try {
      await addDoc(collection(db, 'waitlist'), { email: email.trim().toLowerCase(), plan: 'pro', createdAt: new Date().toISOString() });
      track('waitlist_joined');
      setState('done');
    } catch {
      setState('error');
    }
  };

  if (state === 'done')
    return (
      <p className={styles.done} role="status">
        You are on the list. We will email you when Pro opens.
      </p>
    );

  return (
    <form className={styles.form} onSubmit={submit}>
      <Input type="email" required placeholder="you@agency.com" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Button variant="accent" type="submit" disabled={state === 'busy'}>
        {state === 'busy' ? 'Adding' : 'Join the Pro waitlist'}
      </Button>
      {state === 'error' && (
        <span className={styles.error} role="alert">
          Could not add you. Please try again.
        </span>
      )}
    </form>
  );
}
