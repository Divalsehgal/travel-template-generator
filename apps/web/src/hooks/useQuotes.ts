'use client';

import type { QuoteRecord } from '@parao/quote';
import { addDoc, collection, doc, getDoc, getDocs, orderBy, query, setDoc, updateDoc } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { useAuth } from './useAuth';

const clean = <T>(x: T): T => JSON.parse(JSON.stringify(x));

export const useQuotes = () => {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  const uid = user?.uid;
  const requireUid = useCallback(() => {
    if (!uid) throw new Error('Must be logged in');
    return uid;
  }, [uid]);
  const col = useCallback(() => collection(db, 'users', requireUid(), 'quotes'), [requireUid]);

  // The shareable copy lives apart from the private one so the customer link never needs access to the agent's data.
  // The customer's phone number is left out of it.
  const mirror = useCallback(
    async (id: string, patch: Partial<QuoteRecord>) => {
      const { customer, ...rest } = patch;
      await setDoc(doc(db, 'publicQuotes', id), clean({ ...rest, ...(customer && { customer: { ...customer, phone: '' } }), ownerUid: requireUid() }), {
        merge: true,
      });
    },
    [requireUid],
  );

  useEffect(() => {
    if (!user) return;
    let live = true;
    (async () => {
      const snap = await getDocs(query(col(), orderBy('createdAt', 'desc')));
      const list = snap.docs.map((d) => ({ ...(d.data() as QuoteRecord), id: d.id }));
      // Pull in what customers did on their links (opened, accepted) for quotes still waiting
      const synced = await Promise.all(
        list.map(async (q) => {
          if (q.status !== 'sent' && !(q.status === 'draft' && q.viewedAt)) return q;
          const pub = await getDoc(doc(db, 'publicQuotes', q.id)).catch(() => null);
          const p = pub?.exists() ? (pub.data() as Partial<QuoteRecord>) : null;
          if (!p || (p.viewedAt === q.viewedAt && p.acceptedAt === q.acceptedAt)) return q;
          const patch: Partial<QuoteRecord> = { viewedAt: p.viewedAt, acceptedAt: p.acceptedAt, ...(p.acceptedAt && { status: 'accepted' as const }) };
          await updateDoc(doc(db, 'users', user.uid, 'quotes', q.id), clean(patch));
          return { ...q, ...patch };
        }),
      );
      if (live) {
        setQuotes(synced);
        setError(null);
      }
    })()
      .catch((e: unknown) => live && setError(e instanceof Error ? e : new Error('Could not load quotes')))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [user, col, attempt]);

  /** Tries the list again after a failure */
  const reload = useCallback(() => {
    setLoading(true);
    setAttempt((n) => n + 1);
  }, []);

  const add = useCallback(
    async (q: Omit<QuoteRecord, 'id'>) => {
      const id = (await addDoc(col(), clean(q))).id;
      await mirror(id, q);
      return id;
    },
    [col, mirror],
  );

  const update = useCallback(
    async (id: string, patch: Partial<QuoteRecord>) => {
      await updateDoc(doc(db, 'users', requireUid(), 'quotes', id), clean(patch));
      await mirror(id, patch);
      setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
    },
    [requireUid, mirror],
  );

  const get = useCallback(
    async (id: string): Promise<QuoteRecord | null> => {
      const snap = await getDoc(doc(db, 'users', requireUid(), 'quotes', id));
      return snap.exists() ? { ...(snap.data() as QuoteRecord), id: snap.id } : null;
    },
    [requireUid],
  );

  return { quotes, loading, error, reload, add, update, get };
};
