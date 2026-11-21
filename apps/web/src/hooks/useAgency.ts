'use client';

import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { DEFAULT_AGENCY, type Agency } from '@parao/quote';
import { db } from '../config/firebase';
import { useAuth } from './useAuth';

export const useAgency = () => {
  const { user } = useAuth();
  const [agency, setAgency] = useState<Agency>(DEFAULT_AGENCY);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    void getDoc(doc(db, 'users', user.uid, 'agency', 'profile'))
      .then((snap) => {
        if (snap.exists()) {
          setAgency({ ...DEFAULT_AGENCY, ...(snap.data() as Partial<Agency>) });
          setExists(true);
        }
      })
      .finally(() => setLoading(false));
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

  return { agency, exists, loading, save };
};
