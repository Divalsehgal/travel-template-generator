'use client';

import type { Subscription } from '@parao/quote';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { useAuth } from './useAuth';

/** The plan the server last recorded for this account. null means never subscribed. Read only: the browser cannot change it. */
export const useSubscription = () => {
  const { user } = useAuth();
  const [sub, setSub] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let live = true;
    getDoc(doc(db, 'subscriptions', user.uid))
      .then((snap) => live && setSub(snap.exists() ? (snap.data() as Subscription) : null))
      .catch(() => live && setSub(null)) // a failed read shows the free plan rather than blocking the page
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [user]);

  return { sub, loading };
};
