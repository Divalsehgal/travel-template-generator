'use client';

import { DEFAULT_AGENCY, type Agency } from '@parao/quote';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { useAuth } from './useAuth';

export const useAgency = () => {
  const { user } = useAuth();
  const [agency, setAgency] = useState<Agency>(DEFAULT_AGENCY);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user) return;
    let live = true;
    getDoc(doc(db, 'users', user.uid, 'agency', 'profile'))
      .then((snap) => {
        if (!live || !snap.exists()) return;
        setAgency({ ...DEFAULT_AGENCY, ...(snap.data() as Partial<Agency>) });
        setExists(true);
      })
      .catch((e: unknown) => live && setError(e instanceof Error ? e : new Error('Could not load agency')))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [user]);

  const save = useCallback(
    async (next: Agency) => {
      if (!user) throw new Error('Must be logged in');
      // JSON round trip drops undefined, which Firestore rejects
      await setDoc(doc(db, 'users', user.uid, 'agency', 'profile'), JSON.parse(JSON.stringify(next)));
      setAgency(next);
      setExists(true);
    },
    [user],
  );

  return { agency, exists, loading, error, save };
};
