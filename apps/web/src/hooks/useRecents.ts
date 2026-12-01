'use client';

import { pushRecents, type RecentField, type Recents } from '@parao/quote';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { useAuth } from './useAuth';

/** What this agent typed into repeated fields before, newest first, kept on their account so it follows them between devices. */
export function useRecents() {
  const { user } = useAuth();
  const [recents, setRecents] = useState<Recents>({});

  useEffect(() => {
    if (!user) return;
    let live = true;
    getDoc(doc(db, 'users', user.uid, 'agency', 'recents'))
      .then((snap) => live && snap.exists() && setRecents(snap.data() as Recents))
      .catch(() => undefined); // no suggestions is fine; the field still works
    return () => {
      live = false;
    };
  }, [user]);

  const record = useCallback(
    async (values: Partial<Record<RecentField, (string | undefined)[]>>) => {
      if (!user) return;
      const next: Recents = { ...recents };
      for (const [field, added] of Object.entries(values) as [RecentField, (string | undefined)[]][]) next[field] = pushRecents(recents[field], added);
      try {
        await setDoc(doc(db, 'users', user.uid, 'agency', 'recents'), next, { merge: true });
        setRecents(next);
      } catch {
        // Suggestions must never stop a save from going through
      }
    },
    [user, recents],
  );

  return { recents, record };
}
